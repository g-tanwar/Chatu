import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="flex flex-col items-center p-6 md:p-10 text-center fade-in-up max-w-lg">
        <h1 className="text-3xl md:text-4xl font-bold">Your inbox is empty</h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-300 mt-3">Add someone you know, or start a channel for a group.</p>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
          <Link
            to="/addfriend"
            className="bg-indigo-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-indigo-500 shadow-md transition-all duration-200">
            Add a friend
          </Link>
          <Link
            to="/create"
            className="bg-white dark:bg-neutral-800 text-neutral-800 dark:text-white rounded-xl px-5 py-3 font-medium border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 shadow-sm transition-all duration-200">
            New channel
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Home
