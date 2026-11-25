import type { IconProps } from "./types";

export default function SparseGridIcon({
  size = 24,
  width,
  height,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="3.6 3.7 32.8 32.8"
      fill="none"
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      width={width ?? size}
      height={height ?? size}
    >
      <path
        d="M10.1868 3.74554H3.64478V10.2876H10.1868V3.74554Z"
        fill="#E541F6"
      />
      <path
        d="M18.9719 3.74554H12.2429V10.2876H18.9719V3.74554Z"
        fill="#ECE0F2"
      />
      <path
        d="M27.5699 3.74554H21.0278V10.2876H27.5699V3.74554Z"
        fill="#E541F6"
      />
      <path d="M36.355 3.74554H29.813V10.2876H36.355V3.74554Z" fill="#ECE0F2" />
      <path
        d="M10.1868 12.3437H3.64478V19.0726H10.1868V12.3437Z"
        fill="#ECE0F2"
      />
      <path
        d="M18.9719 12.3437H12.2429V19.0726H18.9719V12.3437Z"
        fill="#E541F6"
      />
      <path
        d="M27.5699 12.3437H21.0278V19.0726H27.5699V12.3437Z"
        fill="#E541F6"
      />
      <path d="M36.355 12.3437H29.813V19.0726H36.355V12.3437Z" fill="#ECE0F2" />
      <path
        d="M10.1868 21.1287H3.64478V27.6708H10.1868V21.1287Z"
        fill="#E541F6"
      />
      <path
        d="M18.9719 21.1287H12.2429V27.6708H18.9719V21.1287Z"
        fill="#ECE0F2"
      />
      <path
        d="M27.5699 21.1287H21.0278V27.6708H27.5699V21.1287Z"
        fill="#ECE0F2"
      />
      <path d="M36.355 21.1287H29.813V27.6708H36.355V21.1287Z" fill="#ECE0F2" />
      <path
        d="M10.1868 29.9138H3.64478V36.4558H10.1868V29.9138Z"
        fill="#ECE0F2"
      />
      <path
        d="M18.9719 29.9138H12.2429V36.4558H18.9719V29.9138Z"
        fill="#E541F6"
      />
      <path
        d="M27.5699 29.9138H21.0278V36.4558H27.5699V29.9138Z"
        fill="#ECE0F2"
      />
      <path d="M36.355 29.9138H29.813V36.4558H36.355V29.9138Z" fill="#E541F6" />
    </svg>
  );
}
