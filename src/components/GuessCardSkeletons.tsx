// shimmering placeholders for the 6 guess cards, to be placed inside a grid with a gap
export function GuessCardSkeletons() {
  return (
    <>
      {[1, 2, 3, 4, 5, 6].map((num) => (
        <div key={num} className="card card-side bg-base-200 shadow-xl w-full h-[50px] items-center gap-4 px-2">
          <div className="skeleton w-9 h-9 shrink-0"></div>
          <div className="skeleton h-4 flex-1"></div>
          <div className="skeleton w-4 h-4 shrink-0 rounded-full"></div>
        </div>
      ))}
    </>
  );
}
