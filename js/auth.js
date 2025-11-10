// js/auth.js
import { UserManager } from "https://cdn.jsdelivr.net/npm/oidc-client-ts@2.2.4/+esm";

const cognitoAuthConfig = {
  authority: "https://cognito-idp.us-east-1.amazonaws.com/us-east-1_yJG3dlgPF",
  client_id: "79bdls84bv7k8g2ulqo6rao2ag",
  redirect_uri: "https://staging.daibn1et3kwdk.amplifyapp.com/callback.html",
  response_type: "code",
  scope: "openid email phone profile",
};

export const userManager = new UserManager(cognitoAuthConfig);

export async function signInRedirect() {
  await userManager.signinRedirect();
}

export async function handleSignInCallback() {
  const user = await userManager.signinCallback();
  console.log("User logged in:", user);
  localStorage.setItem("studymate_user", JSON.stringify(user));
  return user;
}

export async function signOutRedirect() {
  const clientId = "79bdls84bv7k8g2ulqo6rao2ag";
const logoutUri = "https://staging.daibn1et3kwdk.amplifyapp.com/login.html";
const cognitoDomain = "https://us-east-1yjg3dlgpf.auth.us-east-1.amazoncognito.com";

  window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`;
}
