export const circle = (cx: number, cy: number, r: number) => {
 return (
 <div
 className="absolute bg-violet-500/45 blur-3xl pointer-events-none opacity-40 z-0"
 style={{
 left: cx,
 top: cy,
 width: r * 2,
 height: r * 2,
 transform: "translate(-50%, -50%)",
 }}
 />
 );
};
