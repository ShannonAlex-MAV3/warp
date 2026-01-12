export const dynamic = "force-dynamic";
import DimensionsMod from "./components/dimensions-mod";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full items-start py-16 px-16 bg-white dark:bg-black flex-wrap justify-center">
        {/* <Grid /> */}
        {/* <Dimensions /> */}
        <DimensionsMod />
      </main>
    </div>
  );
}
