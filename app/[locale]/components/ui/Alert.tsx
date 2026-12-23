"use client";

import React, { ComponentPropsWithoutRef } from "react";
import { CircleAlert } from "lucide-react";
import { motion, HTMLMotionProps } from "motion/react";
import { useAlertStore } from "@/store/alert.store";
import { createBorder } from "@/lib/border";

interface AlertProps extends Omit<HTMLMotionProps<"div">, "title"> {
 title?: string;
 des?: string;
 show?: boolean;
 setShow?: () => void;
 iconProps?: ComponentPropsWithoutRef<typeof CircleAlert>;
 duration?: number;
}

const Alert: React.FC<AlertProps> = ({
 title: propTitle,
 des: propDes,
 show: propShow,
 setShow: propSetShow,
 iconProps,
 duration = 5,
 className = "",
 ...props
}) => {
 const store = useAlertStore();
 const title = propTitle ?? store.title;
 const description = propDes ?? store.description;
 const open = propShow ?? store.open;
 const onClose = propSetShow ?? store.onClose;

 React.useEffect(() => {
 if (!open) return;

 const timeout = setTimeout(() => {
 onClose();
 }, duration * 1000);

 return () => clearTimeout(timeout);
 }, [open, duration, onClose]);

 if (!open) return null;

 return createBorder(
 <motion.div
 initial={{ x: "-100%", opacity: 0 }}
 animate={{ x: "0%", opacity: 1 }}
 exit={{ x: "-100%", opacity: 0 }}
 className={`w-[calc(100%-2rem)] max-w-80 p-4 fixed top-3 inset-s-3 sm:top-5 sm:inset-s-5 z-100 bg-canvas text-ink shadow-[0_0_24px_rgba(124,58,237,0.2)] overflow-hidden ${className}`}
 {...props}
 >
 <div className="flex items-center gap-4">
 <CircleAlert
 {...iconProps}
 className={`${iconProps?.className || ""}`}
 />

 <div className="flex flex-col justify-center items-start">
 {title && (
 <h1 className="font-semibold text-ink">
 {title}
 </h1>
 )}
 {description && (
 <p className="text-xs text-muted-ink">
 {description}
 </p>
 )}
 </div>
 </div>

 <motion.div
 initial={{ width: "100%" }}
 animate={{ width: "0%" }}
 transition={{ duration: duration, ease: "linear" }}
 className="absolute bottom-0 inset-x-0 h-1 bg-violet-500 origin-left"
 />
 </motion.div>,
 );
};

export default Alert;
