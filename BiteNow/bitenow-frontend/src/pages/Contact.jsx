import React, { useState } from 'react';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulating form submission
    setTimeout(() => {
      setIsSent(true);
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setIsSent(false), 5000);
    }, 1000);
  };

  return (
    <div className="flex-1 bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 min-h-[80vh] flex items-center">
      <div className="max-w-5xl mx-auto w-full">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900 mb-4">Get in Touch</h1>
          <p className="text-gray-500 font-medium">Have a question about the platform? Reach out to the developer directly.</p>
        </div>

        <div className="bg-white rounded-[3rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden flex flex-col md:flex-row">
          
          {/* Contact Information Side */}
          <div className="bg-gray-900 text-white p-10 md:p-12 md:w-2/5 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl font-black mb-6">Contact Information</h3>
              <p className="text-gray-400 text-sm mb-8">
                Whether you're looking to collaborate, report a bug, or just want to say hi, feel free to drop a message.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-xl shrink-0">✉️</div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Email Address</p>
                    <a href="mailto:giteshpawar3516@gmail.com" className="font-bold hover:text-orange-400 transition-colors">giteshpawar3516@gmail.com</a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-xl shrink-0">📍</div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Location</p>
                    <p className="font-bold text-gray-100">Amravati, Maharashtra, India</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-xl shrink-0">👨‍💻</div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Developer</p>
                    <p className="font-bold text-gray-100">Gitesh Pawar</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-gray-800">
              <a href="https://portfolio-gitesh-one.vercel.app" target="_blank" rel="noopener noreferrer" className="text-orange-500 font-bold hover:text-orange-400 transition-colors flex items-center gap-2">
                Visit Developer Portfolio →
              </a>
            </div>
          </div>

          {/* Form Side */}
          <div className="p-10 md:p-12 md:w-3/5">
            <h3 className="text-2xl font-black text-gray-900 mb-6">Send a Message</h3>
            
            {isSent ? (
              <div className="bg-green-50 border border-green-100 p-8 rounded-3xl text-center h-full flex flex-col items-center justify-center space-y-4">
                <span className="text-5xl">✅</span>
                <h4 className="text-xl font-bold text-green-900">Message Sent!</h4>
                <p className="text-green-700 text-sm">Thanks for reaching out. I'll get back to you soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Your Name</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm focus:border-orange-500 outline-none transition-colors" 
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Your Email</label>
                  <input 
                    type="email" 
                    required 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm focus:border-orange-500 outline-none transition-colors" 
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Message</label>
                  <textarea 
                    required 
                    rows="4" 
                    value={formData.message}
                    onChange={e => setFormData({...formData, message: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm focus:border-orange-500 outline-none transition-colors resize-none" 
                    placeholder="How can we help you?"
                  ></textarea>
                </div>
                <button 
                  type="submit" 
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-4 rounded-xl transition-all shadow-md active:scale-95"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}