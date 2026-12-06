
import json
import os
import logging
import boto3

from decimal import Decimal
from botocore.exceptions import ClientError

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# DynamoDB connection
dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ["PRODUCTS_TABLE"]
table = dynamodb.Table(TABLE_NAME)


# ==========================================
# 32 PRODUCTS - INITIAL DATABASE DATA
# ==========================================

PRODUCTS = [

    # 16 ELECTRONICS

    {"id": 1, "name": "Smartphone", "price": 15999, "oldPrice": 18999, "category": "smartphones", "rating": 4.5, "badge": "BEST SELLER"},
    {"id": 2, "name": "iPhone 16 Pro", "price": 119900, "oldPrice": 129900, "category": "smartphones", "rating": 4.9, "badge": "PREMIUM"},
    {"id": 3, "name": "Samsung Galaxy S25", "price": 79999, "oldPrice": 89999, "category": "smartphones", "rating": 4.8, "badge": "POPULAR"},
    {"id": 4, "name": "OnePlus 13", "price": 69999, "oldPrice": 74999, "category": "smartphones", "rating": 4.7, "badge": "NEW"},

    {"id": 5, "name": "Laptop", "price": 45999, "oldPrice": 52999, "category": "laptops", "rating": 4.5, "badge": "BEST SELLER"},
    {"id": 6, "name": "MacBook Air M3", "price": 99900, "oldPrice": 114900, "category": "laptops", "rating": 4.9, "badge": "PREMIUM"},
    {"id": 7, "name": "Dell Inspiron Laptop", "price": 54999, "oldPrice": 61999, "category": "laptops", "rating": 4.6, "badge": "POPULAR"},
    {"id": 8, "name": "HP Pavilion Laptop", "price": 58999, "oldPrice": 65999, "category": "laptops", "rating": 4.5, "badge": "DEAL"},

    {"id": 9, "name": "Headphones", "price": 1999, "oldPrice": 2999, "category": "headphones", "rating": 4.4, "badge": "POPULAR"},
    {"id": 10, "name": "Sony Wireless Headphones", "price": 4999, "oldPrice": 5999, "category": "headphones", "rating": 4.8, "badge": "BEST SELLER"},
    {"id": 11, "name": "Premium Bluetooth Headset", "price": 2499, "oldPrice": 3499, "category": "headphones", "rating": 4.5, "badge": "DEAL"},

    {"id": 12, "name": "Smart Watch", "price": 2999, "oldPrice": 3999, "category": "accessories", "rating": 4.3, "badge": "POPULAR"},
    {"id": 13, "name": "Apple Smart Watch", "price": 44900, "oldPrice": 49900, "category": "accessories", "rating": 4.9, "badge": "PREMIUM"},
    {"id": 14, "name": "Wireless Earbuds", "price": 1499, "oldPrice": 2499, "category": "accessories", "rating": 4.4, "badge": "DEAL"},
    {"id": 15, "name": "Bluetooth Speaker", "price": 1999, "oldPrice": 2999, "category": "accessories", "rating": 4.5, "badge": "POPULAR"},
    {"id": 16, "name": "USB-C Charger", "price": 799, "oldPrice": 1199, "category": "accessories", "rating": 4.2, "badge": "NEW"},

    # 16 VEGETABLES

    {"id": 17, "name": "Tomato", "price": 40, "oldPrice": 50, "category": "vegetables", "unit": "kg", "rating": 4.5, "badge": "FRESH"},
    {"id": 18, "name": "Potato", "price": 30, "oldPrice": 40, "category": "vegetables", "unit": "kg", "rating": 4.4, "badge": "FRESH"},
    {"id": 19, "name": "Onion", "price": 35, "oldPrice": 45, "category": "vegetables", "unit": "kg", "rating": 4.5, "badge": "POPULAR"},
    {"id": 20, "name": "Carrot", "price": 60, "oldPrice": 70, "category": "vegetables", "unit": "kg", "rating": 4.6, "badge": "FRESH"},
    {"id": 21, "name": "Cabbage", "price": 35, "oldPrice": 45, "category": "vegetables", "unit": "kg", "rating": 4.3, "badge": "FRESH"},
    {"id": 22, "name": "Cauliflower", "price": 50, "oldPrice": 60, "category": "vegetables", "unit": "kg", "rating": 4.5, "badge": "POPULAR"},
    {"id": 23, "name": "Spinach", "price": 30, "oldPrice": 40, "category": "vegetables", "unit": "kg", "rating": 4.4, "badge": "FRESH"},
    {"id": 24, "name": "Brinjal", "price": 45, "oldPrice": 55, "category": "vegetables", "unit": "kg", "rating": 4.3, "badge": "FRESH"},
    {"id": 25, "name": "Beans", "price": 70, "oldPrice": 80, "category": "vegetables", "unit": "kg", "rating": 4.6, "badge": "FRESH"},
    {"id": 26, "name": "Green Chilli", "price": 20, "oldPrice": 25, "category": "vegetables", "unit": "250g", "rating": 4.4, "badge": "FRESH"},
    {"id": 27, "name": "Cucumber", "price": 35, "oldPrice": 45, "category": "vegetables", "unit": "kg", "rating": 4.3, "badge": "FRESH"},
    {"id": 28, "name": "Capsicum", "price": 65, "oldPrice": 75, "category": "vegetables", "unit": "kg", "rating": 4.5, "badge": "POPULAR"},
    {"id": 29, "name": "Beetroot", "price": 50, "oldPrice": 60, "category": "vegetables", "unit": "kg", "rating": 4.4, "badge": "FRESH"},
    {"id": 30, "name": "Radish", "price": 35, "oldPrice": 45, "category": "vegetables", "unit": "kg", "rating": 4.2, "badge": "FRESH"},
    {"id": 31, "name": "Okra", "price": 55, "oldPrice": 65, "category": "vegetables", "unit": "kg", "rating": 4.5, "badge": "POPULAR"},
    {"id": 32, "name": "Broccoli", "price": 120, "oldPrice": 140, "category": "vegetables", "unit": "kg", "rating": 4.7, "badge": "PREMIUM"}
]


# ==========================================
# CHECK WHETHER TABLE CONTAINS PRODUCTS
# ==========================================

def get_all_products():

    products = []
    scan_kwargs = {}

    while True:

        result = table.scan(**scan_kwargs)

        products.extend(result.get("Items", []))

        last_key = result.get("LastEvaluatedKey")

        if not last_key:
            break

        scan_kwargs["ExclusiveStartKey"] = last_key

    return products


# ==========================================
# INSERT INITIAL PRODUCTS INTO DYNAMODB
# ==========================================

def initialize_products():

    existing_products = get_all_products()

    if existing_products:
        logger.info("Products already exist in DynamoDB")
        return

    logger.info("Inserting initial products into DynamoDB")

    with table.batch_writer() as batch:

        for product in PRODUCTS:

            item = dict(product)

            item["productId"] = str(product["id"])

            if "rating" in item:
                item["rating"] = Decimal(str(item["rating"]))

            batch.put_item(Item=item)

    logger.info("32 products inserted successfully")


# ==========================================
# LAMBDA HANDLER
# ==========================================

def lambda_handler(event, context):

    try:

        # Initialize table only if empty
        initialize_products()

        # Read products from DynamoDB
        products = get_all_products()

        # Convert DynamoDB items to website format
        formatted_products = []

        for product in products:

            item = dict(product)

            item.pop("productId", None)

            formatted_products.append(item)

        # Sort products by ID
        formatted_products.sort(key=lambda x: int(x["id"]))

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps(
                formatted_products,
                default=json_serializer
            )
        }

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
# JSON SERIALIZER
# ==========================================

def json_serializer(value):

    if isinstance(value, Decimal):
        if value % 1 == 0:
            return int(value)

        return float(value)

    raise TypeError(
        f"Type {type(value)} not serializable"
    )


# ==========================================
# RESPONSE
# ==========================================

def response(status_code, body):

    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
        },
        "body": json.dumps(body)
    }
