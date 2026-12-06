import { Link } from 'react-router-dom'

const Pricing = () => {
  return (
    <section className="max-w-xl">
      <h2 className="text-3xl font-bold mb-3 fade-in-up">Free to use</h2>
      <p className="text-neutral-600 dark:text-neutral-300 mb-6">Threadly is one plan. There is no checkout.</p>
      <div className="p-6 rounded-2xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-black/20 fade-in-up">
        <h3 className="text-xl font-semibold">Free</h3>
        <p className="text-neutral-600 dark:text-neutral-300 mt-2">Everything in the app today.</p>
        <ul className="mt-4 space-y-2 text-sm text-neutral-700 dark:text-neutral-200">
          <li>Accounts and sign-in</li>
          <li>Direct chats</li>
          <li>Channels</li>
          <li>Images when Cloudinary is configured</li>
        </ul>
        <div className="mt-6 text-3xl font-bold">$0</div>
        <Link to="/register" className="inline-block mt-6 bg-indigo-600 text-white rounded-xl px-5 py-2.5 font-medium hover:bg-indigo-500">Create a free account</Link>
      </div>
    </section>
  )
}

export default Pricing
