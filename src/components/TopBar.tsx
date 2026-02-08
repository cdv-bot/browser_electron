import { useState, useEffect } from 'react'

const TopBar = () => {
    const [url, setUrl] = useState('')
    const [inputUrl, setInputUrl] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        // Initial URL
        window.browser.getUrl().then((currentUrl: string) => {
            setUrl(currentUrl)
            setInputUrl(currentUrl)
        })

        // Listen for URL changes
        const removeUrlListener = window.browser.onUrlChanged((newUrl: string) => {
            setUrl(newUrl)
            setInputUrl(newUrl)
        })

        // Listen for loading state
        const removeStartListener = window.browser.onLoadingStart(() => setIsLoading(true))
        const removeEndListener = window.browser.onLoadingEnd(() => setIsLoading(false))

        return () => {
            removeUrlListener()
            removeStartListener()
            removeEndListener()
        }
    }, [])

    const handleNavigate = (e: React.FormEvent) => {
        e.preventDefault()
        window.browser.navigate(inputUrl)
    }

    return (
        <div className="h-[60px] bg-[#2f3136] flex items-center px-4 gap-4 border-b border-[#202225] select-none">
            <div className="flex gap-2">
                <button
                    onClick={() => window.browser.back()}
                    className="p-2 hover:bg-[#40444b] rounded-full text-white transition-colors"
                    title="Back"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                </button>
                <button
                    onClick={() => window.browser.forward()}
                    className="p-2 hover:bg-[#40444b] rounded-full text-white transition-colors"
                    title="Forward"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                </button>
                <button
                    onClick={() => window.browser.reload()}
                    className="p-2 hover:bg-[#40444b] rounded-full text-white transition-colors"
                    title="Reload"
                >
                    {isLoading ? (
                        <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>
                    )}
                </button>
            </div>

            <form onSubmit={handleNavigate} className="flex-1 relative">
                <input
                    type="text"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    placeholder="Search or enter URL"
                    className={`w-full bg-[#202225] text-white px-4 py-1.5 rounded-full outline-none focus:ring-2 focus:ring-[#5865f2] border border-transparent transition-all ${isLoading ? 'pr-10' : ''}`}
                />
                {isLoading && (
                     <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="animate-spin text-[#5865f2]" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                        </svg>
                    </div>
                )}
            </form>

            <div className="flex gap-2">
                {/* Placeholder for settings or extensions */}
                <div className="w-8 h-8 rounded-full bg-[#5865f2] flex items-center justify-center text-white text-xs font-bold">
                    A
                </div>
            </div>
        </div>
    )
}

export default TopBar
