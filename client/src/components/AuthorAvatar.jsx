import { useState } from "react";
import { getInitials } from "../utils";

export default function AuthorAvatar({ user, size = 32 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const name = user?.FirstName || "Writer";
  const src = user?.ProfileImg;

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="author-avatar"
        style={{ width: size, height: size }}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <span
      className="author-avatar author-avatar-fallback"
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.38) }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
