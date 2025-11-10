// js/cognitoAuth.js

const poolData = {
  UserPoolId: "us-east-1_yJG3dlgPF", // ✅ your NEW User Pool ID
  ClientId: "79bdls84bv7k8g2ulqo6rao2ag", // ✅ your NEW App Client ID
};

const userPool = new AmazonCognitoIdentity.CognitoUserPool(poolData);

/* -----------------------------
   SIGN UP USER
------------------------------ */
export function signUpUser(name, email, password) {
  return new Promise((resolve, reject) => {
    const attributeList = [
      new AmazonCognitoIdentity.CognitoUserAttribute({ Name: "email", Value: email }),
      new AmazonCognitoIdentity.CognitoUserAttribute({ Name: "name", Value: name }),
    ];

    // Use email directly as the username (your new pool supports this)
    userPool.signUp(email, password, attributeList, null, (err, result) => {
      if (err) {
        reject(err.message || JSON.stringify(err));
      } else {
        resolve(result.user);
      }
    });
  });
}

/* -----------------------------
   SIGN IN USER
------------------------------ */
export function signInUser(email, password) {
  return new Promise((resolve, reject) => {
    const authDetails = new AmazonCognitoIdentity.AuthenticationDetails({
      Username: email,
      Password: password,
    });

    const userData = {
      Username: email,
      Pool: userPool,
    };

    const cognitoUser = new AmazonCognitoIdentity.CognitoUser(userData);
    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (result) => {
        const accessToken = result.getAccessToken().getJwtToken();
        const idToken = result.getIdToken().getJwtToken();
        const refreshToken = result.getRefreshToken().getToken();

        // Save tokens locally
        localStorage.setItem(
          "studymate_user",
          JSON.stringify({ email, accessToken, idToken, refreshToken })
        );

        resolve(result);
      },
      onFailure: (err) => reject(err.message || JSON.stringify(err)),
    });
  });
}

/* -----------------------------
   SIGN OUT USER
------------------------------ */
export function signOutUser() {
  const user = userPool.getCurrentUser();
  if (user) {
    user.signOut();
  }
  localStorage.removeItem("studymate_user");
  window.location.href = "login.html";
}
