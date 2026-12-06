# 🛒 ShahulHameedShopping
### AWS Serverless E-Commerce Web Application

<p align="center">
  <b>A Cloud-Based E-Commerce Application Built Using AWS Serverless Architecture</b>
</p>

---

## 📌 Project Overview

**ShahulHameedShopping** is a serverless e-commerce web application developed using Amazon Web Services (AWS).

The application provides an online shopping experience where customers can browse electronics and fresh vegetables, register or log in, and manage shopping cart activities.

The frontend is hosted on Amazon S3 and communicates with serverless backend APIs through Amazon API Gateway and AWS Lambda.

This project demonstrates practical implementation of AWS cloud services, serverless architecture, API integration, authentication, and cloud-based application deployment.

---

## 🎯 Project Objectives

- Build a cloud-based e-commerce application.
- Host frontend files using Amazon S3.
- Develop serverless backend functionality using AWS Lambda.
- Integrate frontend and backend through API Gateway.
- Implement customer authentication using Amazon Cognito.
- Store application data using Amazon DynamoDB.
- Configure custom domain and DNS management.
- Understand real-world AWS cloud architecture.

---

## 🏗️ AWS Architecture

### Application Architecture

```text
                 CUSTOMER
                    |
                    |
              WEB BROWSER
                    |
                    |
             AMAZON S3
          STATIC WEBSITE HOSTING
                    |
                    |
             FRONTEND UI
          HTML + CSS + JAVASCRIPT
                    |
                    |
             API GATEWAY
                    |
                    |
               AWS LAMBDA
                    |
             --------------
             |            |
             |            |
         DYNAMODB      COGNITO
         DATABASE    AUTHENTICATION


       DOMAIN MANAGEMENT
             |
          ROUTE 53
             |
       CUSTOM DOMAIN

       SSL CERTIFICATE
             |
             ACM
```

*Note: This is a logical overview. Route 53 and ACM are separate domain and certificate components, not a direct replacement for the S3-to-CloudFront HTTPS delivery path. CloudFront deployment is pending.*

---

## ☁️ AWS Services Used

| AWS Service | Purpose |
|---|---|
| Amazon S3 | Static frontend hosting |
| AWS Lambda | Serverless backend execution |
| Amazon API Gateway | API endpoints and integration |
| Amazon DynamoDB | NoSQL database |
| Amazon Cognito | Customer authentication |
| AWS IAM | Identity and access management |
| Amazon Route 53 | DNS and domain management |
| AWS Certificate Manager | SSL/TLS certificate management |

---

## 🛠️ Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Python / AWS Lambda (where implemented)
- Amazon API Gateway

### Cloud Platform
- Amazon Web Services (AWS)

### Database
- Amazon DynamoDB

### Authentication
- Amazon Cognito

### Version Control
- Git
- GitHub

---

## ✨ Application Features

### 1. Customer Authentication
- Customer registration.
- Customer login.
- Authentication integration using Amazon Cognito.

### 2. Product Catalog
- Electronics product collection.
- Fresh vegetables product collection.
- Product browsing through the frontend.

### 3. Shopping Cart
- Add products to cart.
- Retrieve shopping cart information.
- Manage cart operations through backend APIs.

### 4. Serverless Backend
- AWS Lambda functions.
- API Gateway integration.
- Serverless request processing.
- Frontend and backend communication.

### 5. Cloud Hosting
- Static website hosting through Amazon S3.
- AWS-based application deployment.
- Custom domain configuration using Route 53.

---

## 📂 GitHub Project Structure

```text
ShahulShopping-Serverless-Ecommerce/
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── style.css
│   ├── script.js
│   └── other frontend assets
│
├── README.md
│
└── backend/              (planned upload)
```

*The repository currently contains the frontend files and README. Backend source code is maintained separately and has not yet been uploaded.*

---

## 🔄 Application Workflow

1. Customer opens the e-commerce website.
2. Frontend files are delivered from Amazon S3.
3. Customer registers or logs in through Cognito authentication.
4. Customer browses available products.
5. Frontend sends API requests to Amazon API Gateway.
6. API Gateway invokes the appropriate Lambda function.
7. Lambda processes application requests.
8. DynamoDB stores or retrieves application data.
9. Backend responses are returned to the frontend.

---

## 🔐 Security and Networking

- AWS IAM for access control.
- Cognito for customer authentication.
- API Gateway for backend API access.
- ACM for SSL/TLS certificate management.
- Route 53 for DNS management.

**HTTPS status:** Custom domain and certificate configuration have been worked on. HTTPS delivery for the S3-hosted frontend through CloudFront remains pending AWS account verification.

---

## 🚀 Deployment Overview

### Frontend Deployment
1. Create an Amazon S3 bucket.
2. Enable static website hosting.
3. Upload frontend HTML, CSS, and JavaScript files.
4. Configure appropriate bucket access policies.
5. Access the website through the S3 website endpoint.

### Backend Integration
1. Create Lambda functions.
2. Configure API Gateway routes.
3. Integrate API Gateway with Lambda.
4. Configure DynamoDB access.
5. Connect frontend JavaScript to backend API endpoints.

### Authentication
1. Create an Amazon Cognito user pool.
2. Configure customer registration and login.
3. Integrate Cognito authentication into the frontend.

### Domain Configuration
1. Register and configure the custom domain.
2. Configure DNS records using Route 53.
3. Request and validate an ACM certificate.
4. Configure CloudFront for HTTPS delivery (pending account verification).

---

## 📚 Skills Gained

Through this project, I gained practical experience in:

- AWS Cloud Computing.
- Serverless architecture.
- Amazon S3 static website hosting.
- AWS Lambda function development.
- API Gateway integration.
- DynamoDB database operations.
- Cognito authentication.
- IAM access management.
- Route 53 DNS configuration.
- ACM certificate management.
- Frontend and backend integration.
- Git and GitHub version control.
- Cloud troubleshooting.

---

## 🔮 Future Enhancements

- Complete CloudFront integration.
- Enable HTTPS for the custom domain.
- Implement order management.
- Add payment gateway integration.
- Improve application monitoring.
- Implement CI/CD automation.
- Add advanced cloud security controls.

---

## 👨‍💻 Developer Information

**Name:** Shaik Shahul Hameed

**Career Goal:** Aspiring Cloud & DevOps Engineer

**GitHub:**  
https://github.com/shaikshahulhameed69

**Project:** ShahulHameedShopping – AWS Serverless E-Commerce Application

---

## ⭐ Acknowledgement

This project was developed as a hands-on learning initiative to gain practical experience in AWS Cloud Computing and serverless application development.

Thank you for visiting my GitHub repository!

If you find this project interesting, feel free to explore the repository and share your feedback.
