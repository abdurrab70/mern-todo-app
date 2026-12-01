# Developer Information

Authenticated users can open **Developer information** from the account menu, directly above **Sign out**.

Administrators can edit the identity card from Admin Dashboard → Developer info. Profile images can be uploaded as JPG, PNG, or WebP (maximum 650 KB), or supplied as a publicly accessible HTTPS image URL. Uploaded images are stored as a data URL in MongoDB, so they do not depend on ephemeral server filesystem storage.

The image upload endpoint is admin-only and validates the MIME type and file signature.
