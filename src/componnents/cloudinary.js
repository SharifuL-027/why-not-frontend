const UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;

/** Cloudinary image resized to `width` and sent in the smallest format the browser reads. Other URLs are returned unchanged. */
export function cldImage(url, width = 1600) {
  const m = typeof url === "string" && url.match(UPLOAD);
  return m ? `${m[1]}f_auto,q_auto,w_${width},c_limit/${m[2]}` : url;
}
