import { Wall } from "@/components/wall";
import { profile } from "@/lib/profile";

export default function Home() {
  return (
    <div className="mx-auto max-w-[860px] p-3 sm:p-4">
      <header className="rounded-lg bg-primary px-4 py-2 text-xl font-bold text-primary-foreground">
        wall
      </header>

      <main className="mt-3 grid grid-cols-[120px_1fr] gap-x-4 sm:grid-cols-[250px_1fr] sm:gap-x-7">
        <aside className="contents sm:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.photo}
            alt={profile.name}
            width={800}
            height={800}
            className="aspect-square w-full object-cover"
          />
          <section className="max-sm:order-2 max-sm:col-span-2 max-sm:mt-4 sm:mt-8">
            <h2 className="rounded-lg border border-input bg-accent px-4 py-2 text-sm">
              Information
            </h2>
            <dl className="mt-1 grid grid-cols-2 gap-5 rounded-xl border border-border bg-muted px-4 py-4 text-sm sm:grid-cols-1">
              <div>
                <dt className="text-muted-foreground">Networks</dt>
                <dd>{profile.networks}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Current City</dt>
                <dd>{profile.currentCity}</dd>
              </div>
            </dl>
          </section>
        </aside>

        <div className="contents sm:block sm:min-w-0">
          <h1 className="text-xl font-bold max-sm:order-1">{profile.name}</h1>
          <div className="max-sm:order-3 max-sm:col-span-2 max-sm:mt-5 sm:mt-3">
            <h2 className="mb-2 text-base">Wall</h2>
            <Wall />
          </div>
        </div>
      </main>
    </div>
  );
}
