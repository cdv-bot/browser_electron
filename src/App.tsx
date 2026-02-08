import TopBar from './components/TopBar'

function App() {
  return (
    <div className="flex flex-col h-screen bg-[#36393f] overflow-hidden">
      <TopBar />
      <div className="flex-1 relative">
        {/* The BrowserView will be positioned here by the main process */}
        <div className="absolute inset-0 flex items-center justify-center text-gray-500 pointer-events-none">
          {/* Fallback or loading state */}
        </div>
      </div>
    </div>
  )
}

export default App
