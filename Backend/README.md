# ⚙️ Backend – ShahulHameedShopping

### AWS Serverless E-Commerce Backend Architecture

---

## 📌 Project Overview

The backend of **ShahulHameedShopping** is developed using AWS Serverless Services to handle customer authentication, user registration, and shopping cart operations.

The backend uses AWS Lambda for serverless computing and Amazon DynamoDB for NoSQL database management.

It provides scalable, flexible, and cost-effective backend functionality without managing traditional servers.

---

## 🏗️ AWS Services Used

| AWS Service | Purpose |
|---|---|
| AWS Lambda | Executes backend business logic |
| Amazon DynamoDB | Stores application data |
| Amazon S3 | Hosts frontend static website |
| Amazon API Gateway | Connects frontend with Lambda functions |
| AWS IAM | Manages permissions and access |

---

## 📂 Backend Project Structure

```text
backend/
│
├── auth-service/
│   └── lambda_function.py
│
├── cart-service/
│   └── lambda_function.py
│
└── README.md
```

---

## ⚡ AWS Lambda Functions

### 1. Authentication Lambda

**Purpose:** Handles customer registration and login operations.

Responsibilities:

- Customer registration
- User login
- Validating customer details
- Processing authentication requests
- Connecting with DynamoDB

### 2. Shopping Cart Lambda

**Purpose:** Handles shopping cart operations.

Responsibilities:

- Add products to cart
- Retrieve cart items
- Update cart information
- Remove products from cart
- Store cart information in DynamoDB

---

## 🗄️ Amazon DynamoDB

Amazon DynamoDB is used as the NoSQL database for storing application information.

**Database operations:**

- Store customer registration details
- Retrieve customer information during login
- Store shopping cart items
- Retrieve cart information
- Update and delete cart records

---

## 🔗 Backend Architecture Flow

```text
             Customer
                 |
                 v
          Frontend Website
                 |
                 v
          Amazon API Gateway
                 |
          -----------------
          |               |
          v               v
    Auth Lambda       Cart Lambda
          |               |
          v               v
       DynamoDB        DynamoDB
          |               |
          -----------------
                 |
                 v
          Backend Response
                 |
                 v
          Frontend Website
```

---

## 🔐 Security

- AWS IAM permissions for Lambda execution.
- API Gateway integration with backend functions.
- DynamoDB access through authorized IAM roles.
- Backend processing without exposing database credentials in frontend code.

---

## 🚀 Key Features

- Serverless backend architecture.
- AWS Lambda-based processing.
- DynamoDB database integration.
- Customer registration and login.
- Shopping cart management.
- API Gateway integration.
- No EC2 server management required.
- Scalable cloud-based application.

---

## 💡 Skills Demonstrated

- AWS Lambda
- Amazon DynamoDB
- Amazon API Gateway
- Amazon S3
- AWS IAM
- Python
- Serverless Architecture
- REST API Integration
- Cloud Application Development

---

## 👨‍💻 Project Information

**Project Name:** ShahulHameedShopping

**Project Type:** AWS Serverless E-Commerce Application

**Backend Technology:** Python

**Cloud Provider:** Amazon Web Services (AWS)

**Architecture:** Serverless Architecture

**Developer:** Shaik Shahul Hameed

---

⭐ Built as a hands-on AWS Cloud and DevOps project to demonstrate practical knowledge of serverless application development.
