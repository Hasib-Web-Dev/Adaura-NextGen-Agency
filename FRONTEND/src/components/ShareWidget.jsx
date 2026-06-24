import React, { useState, useEffect, useRef } from 'react';
import { Share2, Link as LinkIcon, Check, X } from 'lucide-react';
import Swal from 'sweetalert2';

function ShareWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const widgetRef = useRef(null);
  
  const siteUrl = window.location.origin;
  const shareTitle = "AdAura Nextgen Agency - Premier Logistics & Shipping Management";
  const shareText = "Check out AdAura Nextgen Agency, the most reliable parcel shipping & logistics management system!";

  // Click outside to close handler
  useEffect(() => {
    function handleClickOutside(event) {
      if (widgetRef.current && !widgetRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      
      Swal.fire({
        title: 'Link Copied!',
        text: 'Website URL copied to clipboard.',
        icon: 'success',
        toast: true,
        position: 'top-end',
        timer: 2000,
        showConfirmButton: false,
        background: '#10141e',
        color: '#f3f4f6'
      });
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: siteUrl,
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error("Native share failed:", err);
        }
      }
    } else {
      setIsOpen(!isOpen);
    }
  };

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(siteUrl)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + " " + siteUrl)}`,
    messenger: `https://www.facebook.com/dialog/send?app_id=123456789&link=${encodeURIComponent(siteUrl)}&redirect_uri=${encodeURIComponent(siteUrl)}`
  };

  return (
    <div className="share-widget-container" ref={widgetRef}>
      {isOpen && (
        <div className="share-dropdown glass-card">
          <div className="share-dropdown-header">
            <span>Share Website</span>
            <button onClick={() => setIsOpen(false)} className="share-close-btn" aria-label="Close Share Menu">
              <X size={14} />
            </button>
          </div>
          
          <div className="share-options-list">
            {/* Facebook */}
            <a 
              href={shareLinks.facebook} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="share-option-item fb"
              onClick={() => setIsOpen(false)}
            >
              <svg viewBox="0 0 24 24" className="share-icon-svg">
                <path fill="currentColor" d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
              </svg>
              <span>Facebook</span>
            </a>

            {/* Messenger */}
            <a 
              href={shareLinks.messenger} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="share-option-item msg"
              onClick={() => setIsOpen(false)}
            >
              <svg viewBox="0 0 24 24" className="share-icon-svg">
                <path fill="currentColor" d="M12 2C6.36 2 2 6.13 2 11.7c0 2.92 1.2 5.55 3.19 7.43.16.15.26.37.26.6v2.54c0 .54.58.91 1.07.67l2.84-1.4c.15-.08.33-.1.49-.07 1.15.25 2.34.39 3.58.39 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2zm1.09 12.19l-2.28-2.42-4.45 2.42c-.51.28-.86-.28-.5-.77l2.45-3.32 2.28 2.42 4.45-2.42c.51-.28.86.28.5.77l-2.45 3.32z"/>
              </svg>
              <span>Messenger</span>
            </a>

            {/* WhatsApp */}
            <a 
              href={shareLinks.whatsapp} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="share-option-item wa"
              onClick={() => setIsOpen(false)}
            >
              <svg viewBox="0 0 24 24" className="share-icon-svg">
                <path fill="currentColor" d="M12.012 2c-5.506 0-9.97 4.46-9.97 9.963 0 1.76.46 3.415 1.258 4.86L2 22l5.353-1.403a9.923 9.923 0 004.66 1.168c5.505 0 9.969-4.461 9.969-9.962C21.98 6.46 17.518 2 12.012 2zm0 18.258c-1.503 0-2.98-.387-4.28-1.123l-.307-.174-3.18.834.848-3.097-.19-.304A8.196 8.196 0 013.782 12c0-4.529 3.69-8.217 8.23-8.217 4.54 0 8.23 3.688 8.23 8.217 0 4.53-3.69 8.218-8.23 8.218z"/>
              </svg>
              <span>WhatsApp</span>
            </a>

            {/* Copy Link */}
            <button onClick={handleCopyLink} className="share-option-item copy">
              {copied ? <Check size={18} className="share-icon-copied" /> : <LinkIcon size={18} />}
              <span>{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <button 
        onClick={navigator.share ? handleNativeShare : () => setIsOpen(!isOpen)} 
        className={`share-fab ${isOpen ? 'active' : ''}`}
        aria-label="Share Website"
      >
        <Share2 size={20} />
      </button>
    </div>
  );
}

export default ShareWidget;
