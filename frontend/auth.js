
// ==========================================
// SHAHULHAMEEDSHOPPING
// AMAZON COGNITO AUTHENTICATION
// AWS REGION: US-EAST-2 (OHIO)
// ==========================================


// 1. COGNITO CONFIGURATION

const cognitoConfig = {
    UserPoolId: "us-east-2_8HkFvb9L7",
    ClientId: "64s1lrgsab68urlmtshtukmspn"
};


// 2. CHECK COGNITO SDK

if (typeof AmazonCognitoIdentity === "undefined") {
    throw new Error(
        "Amazon Cognito SDK not loaded. Check the SDK script in your HTML files."
    );
}


// 3. CREATE COGNITO USER POOL

const userPool = new AmazonCognitoIdentity.CognitoUserPool({
    UserPoolId: cognitoConfig.UserPoolId,
    ClientId: cognitoConfig.ClientId
});


// 4. CUSTOMER SIGNUP

function signUpCustomer(name, email, password) {

    return new Promise((resolve, reject) => {

        name = name.trim();
        email = email.trim().toLowerCase();

        if (!name || !email || !password) {
            reject(new Error("Please fill in all required fields."));
            return;
        }

        const attributes = [
            new AmazonCognitoIdentity.CognitoUserAttribute({
                Name: "email",
                Value: email
            }),
            new AmazonCognitoIdentity.CognitoUserAttribute({
                Name: "name",
                Value: name
            })
        ];

        userPool.signUp(
            email,
            password,
            attributes,
            null,
            (error, result) => {

                if (error) {
                    reject(error);
                    return;
                }

                sessionStorage.setItem("signupEmail", email);

                resolve({
                    message: "Signup successful. Verify your email.",
                    username: result.user.getUsername(),
                    email: email,
                    userConfirmed: result.userConfirmed
                });

            }
        );

    });

}


// 5. VERIFY CUSTOMER EMAIL

function verifyCustomerEmail(email, verificationCode) {

    return new Promise((resolve, reject) => {

        email = email.trim().toLowerCase();
        verificationCode = verificationCode.trim();

        if (!email || !verificationCode) {
            reject(new Error("Email and verification code are required."));
            return;
        }

        const cognitoUser =
            new AmazonCognitoIdentity.CognitoUser({
                Username: email,
                Pool: userPool
            });

        cognitoUser.confirmRegistration(
            verificationCode,
            true,
            (error, result) => {

                if (error) {
                    reject(error);
                    return;
                }

                sessionStorage.removeItem("signupEmail");

                resolve({
                    message: "Email verified successfully",
                    result: result
                });

            }
        );

    });

}


// 6. CUSTOMER LOGIN

function loginCustomer(email, password) {

    return new Promise((resolve, reject) => {

        email = email.trim().toLowerCase();

        if (!email || !password) {
            reject(new Error("Please enter your email and password."));
            return;
        }

        const authenticationDetails =
            new AmazonCognitoIdentity.AuthenticationDetails({
                Username: email,
                Password: password
            });

        const cognitoUser =
            new AmazonCognitoIdentity.CognitoUser({
                Username: email,
                Pool: userPool
            });

        cognitoUser.authenticateUser(
            authenticationDetails,
            {

                onSuccess: function(session) {

                    const idToken = session.getIdToken();

                    resolve({
                        message: "Login successful",
                        email: idToken.payload.email,
                        name: idToken.payload.name || "",
                        userId: idToken.payload.sub
                    });

                },

                onFailure: function(error) {
                    reject(error);
                },

                newPasswordRequired: function() {

                    reject(
                        new Error(
                            "A new password is required. Please complete the password reset process."
                        )
                    );

                }

            }
        );

    });

}


// 7. CUSTOMER LOGOUT

function logoutCustomer() {

    const cognitoUser = userPool.getCurrentUser();

    if (cognitoUser) {
        cognitoUser.signOut();
    }

}


// 8. GET LOGGED-IN CUSTOMER

function getLoggedInCustomer() {

    return new Promise((resolve, reject) => {

        const cognitoUser = userPool.getCurrentUser();

        if (!cognitoUser) {
            resolve(null);
            return;
        }

        cognitoUser.getSession((error, session) => {

            if (error) {
                reject(error);
                return;
            }

            if (!session || !session.isValid()) {
                resolve(null);
                return;
            }

            const idToken = session.getIdToken();

            resolve({
                email: idToken.payload.email,
                name: idToken.payload.name || "",
                userId: idToken.payload.sub
            });

        });

    });

}


// 9. GET COGNITO JWT ID TOKEN
// Used by API Gateway JWT Authorizer.

function getAuthorizationToken() {

    return new Promise((resolve, reject) => {

        const cognitoUser = userPool.getCurrentUser();

        if (!cognitoUser) {
            reject(new Error("Please login before accessing the cart."));
            return;
        }

        cognitoUser.getSession((error, session) => {

            if (error) {
                reject(error);
                return;
            }

            if (!session || !session.isValid()) {
                reject(new Error("Your login session has expired. Please login again."));
                return;
            }

            const idToken = session.getIdToken();

            if (!idToken) {
                reject(new Error("Cognito ID token is unavailable."));
                return;
            }

            resolve(idToken.getJwtToken());

        });

    });

}


// 10. CHECK CUSTOMER LOGIN STATUS

function isCustomerLoggedIn() {

    return new Promise(resolve => {

        getLoggedInCustomer()
            .then(customer => {
                resolve(customer !== null);
            })
            .catch(() => {
                resolve(false);
            });

    });

}


// 11. MAKE FUNCTIONS AVAILABLE TO HTML AND SCRIPT.JS

window.ShahulAuth = {

    signUpCustomer,
    verifyCustomerEmail,
    loginCustomer,
    logoutCustomer,
    getLoggedInCustomer,
    getAuthorizationToken,
    isCustomerLoggedIn

};


// 12. AUTHENTICATION LOADED

console.log(
    "ShahulHameedShopping Cognito Authentication Loaded Successfully"
);
