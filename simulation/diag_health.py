import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, weekly_sim as W
def diag(adh, n=60):
    f=[]; inj_weeks=[]; inj_events=[]; lim=[]; ph={}
    for i in range(n):
        rng=np.random.default_rng(i); s=W.new_player('DB',rng,weekly_adherence=adh); R=W.rows('DB'); ev=0; wk=0; prev=0
        for wi in range(208):
            g=9+wi//52; w=wi%52+1; W.step(s,R[(g,w)],rng)
            f.append(s.fatigue); ph.setdefault(W.phase_key(R[(g,w)]['phase']),[]).append(s.fatigue)
            if s.injury_weeks_left>prev: ev+=1
            prev=s.injury_weeks_left
            if s.injury_status=='out_weeks': wk+=1
        inj_events.append(ev/4); inj_weeks.append(wk/4); lim.append(s.injured_ever_limiting)
    return dict(fatigue_mean=round(np.mean(f),1), fatigue_p90=round(np.percentile(f,90),1), by_phase={k:round(np.mean(v),1) for k,v in ph.items()},
                injuries_per_year=round(np.mean(inj_events),2), weeks_out_per_year=round(np.mean(inj_weeks),2), ever_limiting=round(np.mean(lim),2))
if __name__=='__main__':
    for a in (0.3,0.55,0.8,1.0): print(a, diag(a))
