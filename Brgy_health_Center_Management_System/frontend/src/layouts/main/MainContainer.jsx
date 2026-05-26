
const MainContainer = ({ className, children }) => {
  return (
    <main className={`w-full min-h-screen ${className}`}>
      {children}
    </main>
  );
}

export default MainContainer;
