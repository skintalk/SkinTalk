'use client';

import { useState, useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { getSupabase } from '@/lib/supabase';
import dynamic from 'next/dynamic';
const Header = dynamic(() => import('@/components/Header'), { ssr: false });
import Footer from '@/components/Footer';
import policy from './policy.json';

interface Category {
    id: string;
    name: string;
}

export default function TermsPage() {
    const router = useRouter();
    const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        const supabase = getSupabase();
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUser(user);
        });

        const loadCategories = async () => {
            const { data } = await supabase.from('product_categories').select('*').order('name');
            if (data) setCategories(data);
        };
        loadCategories();
    }, []);

    const handleLogout = async () => {
        const supabase = getSupabase();
        await supabase.auth.signOut();
        router.refresh();
    };

    const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            const headerOffset = 160;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    return (
        <div style={{ background: '#fffcfd', minHeight: '100vh' }}>
            <Header 
                user={user}
                cartCount={0}
                onLogout={handleLogout}
                onLoginClick={() => router.push('/#login')}
                onCartClick={() => router.push('/products')}
                onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
                categories={categories}
            />

            <main style={{ paddingTop: '20px', paddingBottom: '60px' }}>
                <div className="container terms-grid">
                    {/* Sidebar */}
                    <aside className="terms-sidebar">
                        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Navigation</h4>
                            {policy.map((section, index) => (
                                <a key={section.title} href={`#terms-section-${index + 1}`} onClick={(e) => scrollToSection(e, `terms-section-${index + 1}`)} style={{ color: 'var(--text-main)', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 500, transition: 'var(--transition)' }} className="sidebar-link">{section.title}</a>
                            ))}
                        </nav>
                        
                        <style jsx>{`
                            .sidebar-link:hover {
                                color: var(--accent) !important;
                                padding-left: 5px;
                            }
                        `}</style>
                    </aside>

                    {/* Content */}
                    <div className="terms-main-content">
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            transition={{ duration: 0.8 }}
                        >
                            <button 
                                onClick={() => router.back()} 
                                style={{ 
                                    background: 'none', 
                                    border: 'none', 
                                    color: 'var(--text-muted)', 
                                    cursor: 'pointer', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.5rem',
                                    marginBottom: '2rem',
                                    fontSize: '0.9rem'
                                }}
                            >
                                <FontAwesomeIcon icon={faArrowLeft} /> Back
                            </button>

                            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '3rem', marginBottom: '1rem', color: 'var(--text-main)' }} id="terms">Return, Refund &amp; Exchange Policy</h1>
                            <div style={{ marginBottom: '3rem', lineHeight: '1.8' }}>
                                <p><strong>SKINTALKS SKINCARE (PVT) LTD</strong></p>
                                <p>Website: <a href="https://www.skintalks.lk">www.skintalks.lk</a></p>
                                <p>Effective Date: 21 December 2026 | Last Updated: 21 December 2026</p>
                            </div>
                            <div id="return-policy" className="terms-content" style={{ lineHeight: '1.8', color: 'var(--text-main)', fontSize: '1.05rem' }}>
                                {policy.map((section, index) => (
                                    <section key={section.title} id={`terms-section-${index + 1}`} style={{ marginBottom: '2.5rem', scrollMarginTop: '160px' }}>
                                        <h2 style={{ fontFamily: 'var(--font-serif)', marginBottom: '1rem' }}>{section.title}</h2>
                                        {renderBlocks(section.blocks)}
                                    </section>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

function renderBlocks(blocks: { type: string; text: string }[]) {
    const content: ReactNode[] = [];
    for (let index = 0; index < blocks.length; index++) {
        const block = blocks[index];
        if (block.type === 'li' || block.type === 'number') {
            const items: ReactNode[] = [];
            const start = index;
            while (index < blocks.length && blocks[index].type === block.type) {
                items.push(<li key={index}>{blocks[index].text}</li>);
                index++;
            }
            index--;
            const List = block.type === 'number' ? 'ol' : 'ul';
            content.push(<List key={start} style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>{items}</List>);
        } else if (block.type === 'heading') {
            content.push(<h3 key={index} style={{ fontFamily: 'var(--font-serif)', margin: '1.5rem 0 0.75rem' }}>{block.text}</h3>);
        } else {
            content.push(<p key={index} style={{ marginBottom: '1rem' }}>{block.text}</p>);
        }
    }
    return content;
}
