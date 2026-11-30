# aerobeat-web-vendor-cognito

Amazon Cognito sign-in for the AeroBeat browser client; the sign-in provider used by
`aerobeat-web-api`. Hosted sign-in page (email/password or Google), authorization code
with PKCE (no secret in the browser), refresh near expiry, revoke on sign-out.

    createCognitoSignIn({ ...AEROBEAT_COGNITO, redirectUri, logoutUri })
      .beginSignIn({provider?}) / .completeSignIn(url) / .getToken() / .signOut()

Swap it by giving `aerobeat-web-api` another object with the same four methods.
Tested by `npm test` here and by `aerobeat-web-api`'s real-browser sign-in test.

## License

The code is [MIT](LICENSE), Copyright (c) 2026 Gambit Games LLC.

AeroBeat, the AeroBeat logo and AeroBeat art are trademarks of Gambit Games LLC. The open-source license covers the code only and grants no right to use the AeroBeat name or branding; forks must use a different name.
