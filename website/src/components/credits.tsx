export function Credits() {
  return (
    <div className="fixed right-0 top-0 z-10 m-4 w-80 rounded-lg bg-opacity-50 p-4 text-right text-white">
      <p style={{ fontStretch: "condensed" }}>
        Made by{" "}
        <a
          className="underline"
          href="https://yufengzhao.com"
          target="_blank"
          rel="noreferrer"
        >
          Yufeng Zhao
        </a>
      </p>
      <p>
        Open source on{" "}
        <a
          className="underline"
          href="https://github.com/yz3440/mta-subway-alert-affected-riders"
          target="_blank"
          rel="noreferrer"
        >
          Github
        </a>
      </p>
    </div>
  );
}
