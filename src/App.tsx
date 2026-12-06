import { useState } from 'react';
import { LabBriefModal, LabLeaseGuard } from '@c2pig/lab-shell';
import { TemplateLabPage } from './pages/TemplateLabPage';

export default function App() {
  const [showLabBrief, setShowLabBrief] = useState(false);
  const [resetEpoch, setResetEpoch] = useState(0);

  const handleBack = () => {
    window.location.href =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:5173/'
        : 'https://0trust.dev/';
  };

  return (
    <>
      <LabLeaseGuard
        labSlug="template-lab"
        labTitle="Zero Trust Lab Template"
        onLeaseEnded={() => setResetEpoch((prev) => prev + 1)}
        onOpenLabFlow={() => setShowLabBrief(true)}
      >
        <TemplateLabPage
          key={resetEpoch}
          onBack={handleBack}
          onOpenLabBrief={() => setShowLabBrief(true)}
        />
      </LabLeaseGuard>

      <LabBriefModal
        open={showLabBrief}
        onClose={() => setShowLabBrief(false)}
        title="Lab Brief · Zero Trust Lab Template"
        subtitle="Model 1 Canonical Shell & Cloud Run Starter"
        scenariosContent={
          <div>
            <p>Replace with 2–3 concrete security scenarios for this lab.</p>
          </div>
        }
        objectiveContent={
          <div>
            <p>Replace with the core Zero Trust invariant learners verify in this lab.</p>
          </div>
        }
        architectureContent={
          <div>
            <p>
              Static SPA on Cloudflare Pages + Hono API on GCP Cloud Run via{' '}
              <code>0trust-lab-router</code> and <code>@c2pig/lab-runtime</code>.
            </p>
          </div>
        }
      />
    </>
  );
}
