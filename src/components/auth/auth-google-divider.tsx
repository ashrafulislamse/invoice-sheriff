import { GoogleSignIn, googleSignInEnabled } from "./google-sign-in";

/**
 * "or continue with" divider + the official Google button, shown only when a
 * Google client ID is configured — never a fake social button.
 */
export function AuthGoogleDivider() {
  if (!googleSignInEnabled) return null;
  return (
    <>
      <div role="separator" className="flex items-center gap-3">
        <span aria-hidden className="h-px flex-1 bg-gray-200" />
        <span className="text-xs font-medium text-gray-500">or continue with</span>
        <span aria-hidden className="h-px flex-1 bg-gray-200" />
      </div>
      <GoogleSignIn />
    </>
  );
}
