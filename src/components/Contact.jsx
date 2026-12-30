import {useState, useRef} from 'react';
import { motion } from 'framer-motion';
import emailjs from '@emailjs/browser';
import { styles } from '../styles';
import { EarthCanvas } from './canvas';
import { SectionWrapper } from '../hoc';
import { slideIn } from '../utils/motion';
// template_re5c2lc
// service_m70hb37 
// Jltm1_vgQ6GOdlisS
const Contact = () => {
  const formRef = useRef();
  const [form, setForm] = useState({
    name : '',
    email : '',
    message : ''
  })
  const[loading, setLoading] = useState(false);
  const handleChange = (e) => {
    const {target} = e;
    const {name, value} = target;
    setForm({
      ...form,
      [name] : value
    })
  }
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      alert('Please fill in your name, email, and message before sending.');
      return;
    }

    setLoading(true);
    // Use emailjs.send (sendForm expects a DOM <form> element, not a plain object).
    emailjs.send(
      'service_m70hb37',
      'template_re5c2lc',
      {
        from_name: form.name.trim(),
        to_name: 'Mijan Shrestha',
        from_email: form.email.trim(),
        reply_to: form.email.trim(),
        to_email: 'msmizans@gmail.com',
        message: form.message.trim(),
      },
      'Jltm1_vgQ6GOdlisS'
    )
    .then(() => {
      setLoading(false);
      alert('Thank you! Your message has been sent to Mijan Shrestha. I will get back to you as soon as possible.');
      setForm({
        name: '',
        email: '',
        message: ''
      });
    }, (error) => {
      setLoading(false);
      console.error('EmailJS error:', error);
      alert('Oops! Something went wrong while sending your message. Please try again or email msmizans@gmail.com directly.');
    });
  }
  return (
    <div className='xl:mt-12 flex xl:flex-row flex-col-reverse gap-10 overflow-hidden' id='contact'>
      <motion.div
        variants={slideIn("left", "tween", 0.2, 1)}
        className="flex-[0.75] bg-black-100 p-8 rounded-2xl"
      >
       <p className={styles.sectionSubText}>Get in touch</p>  
        <h3 className={styles.sectionHeadText}>Contact.</h3>
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="mt-12 flex flex-col gap-8"
        >
          <label className="flex flex-col">
            <span className="text-white font-medium mb-4">Your Name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="What's your name?"
              required
              className="bg-tertiary py-4 px-6 placeholder:text-secondary text-white rounded-lg outline-none border-none font-medium"
            />
          </label>
          <label className="flex flex-col">
            <span className="text-white font-medium mb-4">Your Email</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="What's your email?"
              required
              className="bg-tertiary py-4 px-6 placeholder:text-secondary text-white rounded-lg outline-none border-none font-medium"
            />
          </label>
          <label className="flex flex-col">
            <span className="text-white font-medium mb-4">Your Message</span>
            <textarea
              rows="7"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="What do you want to say?"
              required
              className="bg-tertiary py-4 px-6 placeholder:text-secondary text-white rounded-lg outline-none border-none font-medium"
            />
          </label>
          <button
            type="submit"
            className="bg-tertiary py-3 px-8 outline-none w-fit text-white transition-all hover:bg-slate-400 hover:text-blue-950 font-bold shadow-md shadow-primary rounded-xl"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </motion.div>
      <motion.div
        variants={slideIn("right", "tween", 0.2, 1)}
        className="xl:flex-1 xl:h-auto md:h-[550px] h-[350px] relative z-10"
      >
        <EarthCanvas />
      </motion.div>
    </div>
  )
}

export default SectionWrapper(Contact, "contact");