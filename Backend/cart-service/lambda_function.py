
import json
import os
import logging
import boto3

from decimal import Decimal, InvalidOperation
from boto3.dynamodb.conditions import Key
from botocore.exceptions import ClientError


# ==========================================
# 1. CONFIGURATION
# ==========================================

logger = logging.getLogger()
logger.setLevel(logging.INFO)

dynamodb = boto3.resource("dynamodb")

TABLE_NAME = os.environ["CART_TABLE"]

table = dynamodb.Table(TABLE_NAME)


# ==========================================
# 2. GET CUSTOMER ID FROM COGNITO
# ==========================================

def get_customer_id(event):

    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )

    return claims.get("sub")


# ==========================================
# 3. GET CUSTOMER CART FROM DYNAMODB
# ==========================================

def get_customer_cart(user_id):

    result = table.query(
        KeyConditionExpression=Key("userId").eq(user_id)
    )

    return result.get("Items", [])


# ==========================================
# 4. LAMBDA HANDLER
# ==========================================

def lambda_handler(event, context):

    try:

        method = (
            event.get("requestContext", {})
            .get("http", {})
            .get("method", "GET")
            .upper()
        )

        # ----------------------------------
        # CUSTOMER AUTHENTICATION
        # ----------------------------------

        user_id = get_customer_id(event)

        if not user_id:

            return response(401, {
                "error": "Unauthorized. Please login again."
            })

        # ----------------------------------
        # GET CART
        # ----------------------------------

        if method == "GET":

            cart = get_customer_cart(user_id)

            return response(200, {
                "message": "Cart retrieved successfully",
                "cart": cart
            })

        # ----------------------------------
        # READ REQUEST BODY
        # ----------------------------------

        body = event.get("body")

        if isinstance(body, str):

            try:
                body = json.loads(body) if body else {}

            except json.JSONDecodeError:

                return response(400, {
                    "error": "Invalid JSON request body"
                })

        elif not isinstance(body, dict):

            body = {}

        # ----------------------------------
        # ADD PRODUCT TO CART
        # ----------------------------------

        if method == "POST":

            product_id = body.get("product_id")
            product_name = body.get("name")
            price = body.get("price")
            quantity = body.get("quantity", 1)

            if (
                product_id is None
                or not product_name
                or price is None
            ):

                return response(400, {
                    "error": "product_id, name and price are required"
                })

            try:

                price = Decimal(str(price))
                quantity = int(quantity)

                if (
                    not price.is_finite()
                    or price < 0
                    or quantity < 1
                ):
                    raise ValueError()

            except (ValueError, TypeError, InvalidOperation):

                return response(400, {
                    "error": "Invalid price or quantity"
                })

            product_id = str(product_id)

            # Atomically add quantity or create a new cart item.
            table.update_item(

                Key={
                    "userId": user_id,
                    "productId": product_id
                },

                UpdateExpression=(
                    "SET product_id = :pid, "
                    "#productName = :name, "
                    "price = :price "
                    "ADD quantity :quantity"
                ),

                ExpressionAttributeNames={
                    "#productName": "name"
                },

                ExpressionAttributeValues={
                    ":pid": product_id,
                    ":name": str(product_name),
                    ":price": price,
                    ":quantity": quantity
                }
            )

            cart = get_customer_cart(user_id)

            return response(200, {
                "message": "Product added to cart successfully",
                "cart": cart
            })

        # ----------------------------------
        # REMOVE PRODUCT FROM CART
        # ----------------------------------

        elif method == "DELETE":

            product_id = body.get("product_id")

            if product_id is None:

                return response(400, {
                    "error": "product_id is required"
                })

            table.delete_item(

                Key={
                    "userId": user_id,
                    "productId": str(product_id)
                }
            )

            cart = get_customer_cart(user_id)

            return response(200, {
                "message": "Product removed from cart successfully",
                "cart": cart
            })

        # ----------------------------------
        # INVALID METHOD
        # ----------------------------------

        return response(405, {
            "error": "Method not allowed"
        })

    except ClientError:

        logger.exception("DynamoDB operation failed")

        return response(500, {
            "error": "Database operation failed"
        })

    except Exception:

        logger.exception("Unexpected Lambda error")

        return response(500, {
            "error": "Internal server error"
        })


# ==========================================
# 5. API RESPONSE
# ==========================================

def response(status_code, body):

    return {
        "statusCode": status_code,

        "headers": {
            "Content-Type": "application/json"
        },

        "body": json.dumps(
            body,
            default=json_serializer
        )
    }


# ==========================================
# 6. DECIMAL JSON SERIALIZER
# ==========================================

def json_serializer(value):

    if isinstance(value, Decimal):

        if value % 1 == 0:
            return int(value)

        return float(value)

    raise TypeError(
        f"Type {type(value)} not serializable"
    )
