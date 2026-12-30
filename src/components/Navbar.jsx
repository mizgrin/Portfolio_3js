import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { navLinks, socialLinks, contactDetails } from '../constants';
import { logo, menu, close } from '../assets';

const Navbar = ({ theme = 'dark', onToggleTheme = () => {} }) => {
  const [active, setActive] = useState('Home');
  const [menuToggle, setToggle] = useState(false);

  return (
    <header className='w-full fixed top-0 z-20 bg-primary/95 backdrop-blur-sm border-b border-white/10 transition-colors duration-300'>
      <nav className='px-3 sm:px-6 py-3 flex flex-col gap-2 max-w-[1600px] mx-auto'>
        {/* Top Row: Logo + Utility (Social Icons, Theme Toggle, Mobile Menu) */}
        <div className='w-full flex items-center justify-between gap-3'>
          <Link
            to='/'
            className='flex items-center gap-2 min-w-0 flex-shrink'
            onClick={() => {
              setActive('Home');
              window.scrollTo(0, 0);
            }}
          >
            <img
              src={logo}
              alt='Logo'
              className='w-9 h-9 md:w-12 md:h-12 aspect-square object-contain flex-shrink-0'
            />
            <p className='text-[15px] md:text-[16px] text-neon font-medium cursor-pointer leading-tight truncate'>
              Mijan Shrestha
              <span className='md:block hidden font-light text-white text-xs'>
                Full-Stack WordPress Developer | Design to Deployment
              </span>
            </p>
          </Link>

          {/* Right Controls: Contact (lg+), Social Icons, Theme Switch, Mobile Menu */}
          <div className='flex items-center gap-2 sm:gap-3 flex-shrink-0'>
            <ul className='hidden lg:flex items-center gap-4 mr-1'>
              {contactDetails.map((contact) => (
                <li
                  key={contact.title}
                  className='contact__detail flex items-center gap-1.5'
                  title={contact.title}
                >
                  <div className='icon-holder w-[20px] h-[20px] flex-shrink-0'>
                    <img src={contact.icon} alt={contact.title} className='w-full h-full object-contain' />
                  </div>
                  <div className='contact-value text-white text-xs whitespace-nowrap'>
                    <a
                      href={contact.title === 'Email' ? 'mailto:' + contact.value : 'tel:' + contact.value}
                      className='m-0 hover:text-neon transition-colors'
                      target='_blank'
                      rel='noreferrer'
                    >
                      {contact.value}
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            {/* Visible Social Media Links (tablet & desktop) */}
            <ul className='hidden sm:flex items-center gap-2' aria-label='Social media links'>
              {socialLinks.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.url}
                    target='_blank'
                    rel='noreferrer'
                    title={link.name}
                    aria-label={link.name}
                    className='social-header-btn w-8 h-8 rounded-full bg-tertiary border border-white/15 flex items-center justify-center p-1.5 hover:border-neon hover:-translate-y-0.5 transition-all'
                  >
                    <img src={link.icon} alt={link.name} className='w-full h-full object-contain' />
                  </a>
                </li>
              ))}
            </ul>

            {/* Light / Dark Mode Switch */}
            <button
              type='button'
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className='theme-toggle-btn w-9 h-9 rounded-full bg-tertiary border border-white/20 text-white flex items-center justify-center hover:border-neon hover:text-neon transition-all flex-shrink-0'
            >
              {theme === 'dark' ? (
                <svg className='w-4 h-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                  <circle cx='12' cy='12' r='4' />
                  <path d='M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41' />
                </svg>
              ) : (
                <svg className='w-4 h-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                  <path d='M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' />
                </svg>
              )}
            </button>

            {/* Mobile Menu Trigger */}
            <div className='sm:hidden flex items-center'>
              <button
                type='button'
                aria-label={menuToggle ? 'Close menu' : 'Open menu'}
                onClick={() => setToggle(!menuToggle)}
                className='p-1'
              >
                <img
                  src={menuToggle ? close : menu}
                  alt='menu'
                  className='menu-toggle-icon w-[26px] h-[26px] object-contain cursor-pointer'
                />
              </button>
              <div
                className={`${
                  !menuToggle ? 'hidden' : 'flex'
                } flex-col gap-4 p-5 black-gradient absolute top-full right-3 mt-2 min-w-[210px] z-30 rounded-xl border border-white/10 shadow-xl`}
              >
                <ul className='list-none flex flex-col gap-3'>
                  {navLinks.map((link) => (
                    <li
                      key={link.id}
                      className={`${
                        active === link.title ? 'text-neon' : 'text-white'
                      } hover:text-neon text-[15px] font-medium cursor-pointer`}
                      onClick={() => {
                        setToggle(false);
                        setActive(link.title);
                      }}
                    >
                      <a href={`#${link.id}`}>{link.title}</a>
                    </li>
                  ))}
                </ul>

                <div className='border-t border-white/15 pt-3'>
                  <ul className='flex flex-col gap-2'>
                    {contactDetails.map((contact) => (
                      <li key={contact.title} className='flex items-center gap-2 text-white text-xs'>
                        <img src={contact.icon} alt={contact.title} className='w-4 h-4 object-contain' />
                        <a
                          href={contact.title === 'Email' ? 'mailto:' + contact.value : 'tel:' + contact.value}
                          target='_blank'
                          rel='noreferrer'
                          className='truncate hover:text-neon'
                        >
                          {contact.value}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Second Row: Mobile Social Links (always visible) + Desktop Nav Links */}
        <div className='w-full flex items-center justify-between gap-2'>
          {/* Mobile-only compact visible social links */}
          <ul className='flex sm:hidden items-center justify-center gap-2.5 w-full flex-wrap py-0.5' aria-label='Social media links'>
            {socialLinks.map((link, index) => (
              <li key={index}>
                <a
                  href={link.url}
                  target='_blank'
                  rel='noreferrer'
                  title={link.name}
                  aria-label={link.name}
                  className='social-header-btn w-7 h-7 rounded-full bg-tertiary border border-white/15 flex items-center justify-center p-1 hover:border-neon transition-all'
                >
                  <img src={link.icon} alt={link.name} className='w-full h-full object-contain' />
                </a>
              </li>
            ))}
          </ul>

          {/* Desktop / Tablet Nav Links */}
          <ul className='list-none hidden sm:flex flex-row flex-wrap gap-6 lg:gap-8 justify-end w-full'>
            {navLinks.map((link) => (
              <li
                key={link.id}
                className={`${
                  active === link.title ? 'text-neon' : 'text-white'
                } hover:text-neon text-[14px] md:text-[15px] font-medium cursor-pointer transition-colors`}
              >
                {link.disabled == 'true' ? (
                  <span title='Coming soon' style={{ cursor: 'not-allowed' }} className='text-secondary relative'>
                    {link.title}
                  </span>
                ) : (
                  <a href={`#${link.id}`} onClick={() => setActive(link.title)}>
                    {link.title}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
