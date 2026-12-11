import { useEffect, useRef } from 'react';
import './OurTeam.css';

type MemberProps = { name: string; role: string; image: string; apex?: boolean };

function Member({ name, role, image, apex }: MemberProps) {
  const preview = useRef<HTMLDialogElement>(null);

  return (
    <div className={apex ? 'member-card apex' : 'member-card'}>
      <button type="button" className="photo-frame" aria-label={`Enlarge portrait of ${name}`}
        aria-haspopup="dialog" onClick={() => preview.current?.showModal()}>
        <img src={image} alt="" />
      </button>
      <div className="member-name">{name}</div>
      <div className="member-role">{role}</div>
      <dialog ref={preview} className="team-portrait-preview" aria-label={`${name}, ${role}`}
        onClick={event => { if (event.target === event.currentTarget) preview.current?.close(); }}>
        <div className="p-5">
          <form method="dialog" className="text-right"><button autoFocus className="px-3 py-2">Close</button></form>
          <img src={image} alt={name} />
          <p className="mt-4 text-xl font-bold">{name}</p>
          <p>{role}</p>
        </div>
      </dialog>
    </div>
  );
}

export default function OurTeam() {
  const chart = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chart.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('team-offscreen', !entry.isIntersecting);
      }
    }, { rootMargin: '48px 0px' });
    chart.current.querySelectorAll('.apex-row, .sub-col').forEach(slot => observer.observe(slot));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen pt-20">
      <section className="bg-gradient-to-r from-[#0047AB] to-[#A855F7] py-16 px-4 text-center text-white">
        <h1 className="team-heading text-4xl md:text-5xl font-bold">Our Team</h1>
      </section>
      <div ref={chart} className="team-chart mx-auto max-w-4xl px-3 py-10">
        <section id="board" className="level-box level-board">
          <h2 className="level-label">Level 1 · Board of Trustees</h2>

          <div className="apex-row">
            <Member name="Dr Johnny Odu" role="Chief Trustee" image="/team/johnny-odu.webp" apex />
          </div>

          <div className="tree-branch"></div>

          <div className="sub-row">
            <div className="sub-col">
              <Member name="Cissy Odu" role="Trustee" image="/jpm_founder_enhanced.png" />
            </div>

            <div className="sub-col">
              <Member name="Joy Kyakwita" role="Trustee" image="/team/joy-kyakwita.webp" />
            </div>

            <div className="sub-col">
              <Member name="Benadette Birungi" role="Trustee" image="/team/benadette-birungi.webp" />
            </div>

            <div className="sub-col">
              <Member name="Prof Fred Kirya" role="Trustee" image="/team/fred-kirya.webp" />
            </div>
          </div>
        </section>

        <div className="inter-connector">
          <div className="line-solid"></div>
        </div>

        <section id="executive" className="level-box level-exec">
          <h2 className="level-label">Level 2 · Executive Management</h2>

          <div className="apex-row">
            <Member name="Cissy Odu" role="Executive Director" image="/jpm_founder_enhanced.png" apex />
          </div>

          <div className="tree-branch"></div>

          <div className="sub-row">
            <div className="sub-col">
              <Member name="Dr Moses Ochika" role="Programme Director" image="/team/avatar-programme.svg" />
            </div>

            <div className="sub-col">
              <Member name="Prof Fred Kirya" role="Country Director (Uganda)" image="/team/fred-kirya.webp" />
            </div>

            <div className="sub-col">
              <Member name="Dr Grifance Opio" role="Secretary" image="/team/grifance-opio.jpeg" />
            </div>

            <div className="sub-col">
              <Member name="Chris Audrey Giram" role="Treasurer" image="/team/avatar-treasurer.svg" />
            </div>
          </div>
        </section>

        <div className="inter-connector">
          <div className="line-dashed-green"></div>
        </div>

        <section id="community" className="level-box level-comm">
          <h2 className="level-label">Level 3 · Community Leadership</h2>

          <div className="apex-row">
            <Member name="George Masengere" role="Community Representative (Pallisa District, Eastern Uganda)" image="/team/avatar-community.svg" apex />
          </div>
        </section>
      </div>
    </div>
  );
}
