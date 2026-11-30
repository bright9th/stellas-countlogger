export default function (func: CallableFunction): Promise<void> {
  return new Promise<void>((resolve) =>
    requestAnimationFrame(() => {
      func();
      resolve();
    })
  );
}
