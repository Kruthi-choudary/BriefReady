// Shown for the brief window before we know whether this browser can run
// the 3D experience (client-only WebGL/motion-preference check) or while
// the StoryExperience chunk is still downloading. Intentionally just the
// same background the real hero uses and nothing else — so there's no
// flash of a visually different "other" design on reload, only a
// near-instant blank-to-content fade once the real thing mounts.
export default function StoryLoading() {
  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundColor: "#04140F",
        backgroundImage:
          "radial-gradient(ellipse 60% 45% at 18% 20%, rgba(47,125,87,0.16), transparent 60%)," +
          "radial-gradient(ellipse 55% 40% at 85% 30%, rgba(184,145,47,0.12), transparent 60%)," +
          "radial-gradient(ellipse 60% 45% at 25% 75%, rgba(184,145,47,0.1), transparent 60%)," +
          "radial-gradient(ellipse 55% 40% at 80% 85%, rgba(47,125,87,0.14), transparent 60%)",
      }}
    />
  );
}
