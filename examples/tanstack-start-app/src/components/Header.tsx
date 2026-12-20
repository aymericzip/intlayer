import { useState } from 'react';
import { LocalizedLink } from './localized-link';

export default function Header() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <>
      <header className="flex items-center bg-gray-800 p-4 text-white shadow-lg">
        <button
          aria-label="Open menu"
          className="rounded-lg p-2 transition-colors hover:bg-gray-700"
          onClick={() => setIsOpen(true)}
          type="button"
        >
          Menu
        </button>
        <h1 className="ms-4 text-xl font-semibold">
          <LocalizedLink to="/">
            <img
              alt="TanStack Logo"
              className="h-10"
              src="/tanstack-word-logo-white.svg"
            />
          </LocalizedLink>
        </h1>
      </header>

      <aside
        className={`fixed inset-s-0 top-0 z-50 flex h-full w-80 transform flex-col bg-gray-900 text-white shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-700 p-4">
          <h2 className="text-xl font-bold">Navigation</h2>
          <button
            aria-label="Close menu"
            className="rounded-lg p-2 transition-colors hover:bg-gray-800"
            onClick={() => setIsOpen(false)}
            type="button"
          >
            <span className="sr-only">Close menu</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          <LocalizedLink
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-cyan-600 hover:bg-cyan-700 transition-colors mb-2',
            }}
            className="mb-2 flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-800"
            onClick={() => setIsOpen(false)}
            to="/"
          >
            <span className="font-medium">Home</span>
          </LocalizedLink>

          <LocalizedLink
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-cyan-600 hover:bg-cyan-700 transition-colors mb-2',
            }}
            className="mb-2 flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-800"
            onClick={() => setIsOpen(false)}
            to="/about"
          >
            <span className="font-medium">About</span>
          </LocalizedLink>
        </nav>
      </aside>
    </>
  );
}
