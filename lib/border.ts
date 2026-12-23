import React from "react";

type BorderProps = {
 className?: string;
 children?: React.ReactNode;
};

export const createBorder = (
 Component: React.ReactElement<BorderProps>,
 children?: React.ReactNode,
 className?: string,
) => {
 const mergedClassName = [Component.props.className, className]
 .filter(Boolean)
 .join(" ");
 const alreadyPositioned = /(?:^|\s)(?:[\w-]+:)*(?:fixed|absolute|sticky)(?:\s|$)/.test(
 mergedClassName,
 );
 const keepsVisibleOverflow = /(?:^|\s)overflow-visible(?:\s|$)/.test(mergedClassName);
 const defaultClassName = [
 alreadyPositioned ? "" : "relative",
 keepsVisibleOverflow ? "isolate overflow-visible" : "isolate overflow-hidden",
 "p-px",
 "bg-gradient-to-br from-violet-500/70 via-violet-300/10 to-fuchsia-500/45",
 "before:absolute before:inset-px before:-z-10 before:bg-canvas",
 "shadow-[0_0_24px_rgba(124,58,237,0.18)]",
 ]
 .filter(Boolean)
 .join(" ");

 return React.cloneElement(Component, {
 className: [mergedClassName, defaultClassName].filter(Boolean).join(" "),
 ...(children !== undefined ? { children } : {}),
 });
};
