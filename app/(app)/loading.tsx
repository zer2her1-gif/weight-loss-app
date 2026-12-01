import { Skeleton } from "@/components/ui/skeleton";

export default function AppLoading() {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-3 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="surface p-5 lg:col-span-2">
          <Skeleton className="h-4 w-40" />
          <div className="mt-6 flex items-center gap-6">
            <Skeleton className="h-40 w-40 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-5/6" />
            </div>
          </div>
        </div>
        <div className="surface p-5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-4 h-12 w-32" />
          <Skeleton className="mt-4 h-2 w-full" />
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="surface p-4">
            <Skeleton className="h-9 w-9" />
            <Skeleton className="mt-3 h-2.5 w-20" />
            <Skeleton className="mt-2 h-6 w-16" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="surface p-5 lg:col-span-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-4 h-56 w-full" />
        </div>
        <div className="surface p-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-4 h-10 w-24" />
          <Skeleton className="mt-4 h-2 w-full" />
          <Skeleton className="mt-3 h-9 w-full" />
        </div>
      </div>
    </div>
  );
}
