"""Compile a supporting actor's task and its interruption on the scene clock."""


def stage_tasks(scene, local, cast):
    jobs = scene.pop('tasks', [])
    if not isinstance(jobs, list):
        raise TypeError('tasks must be a list')
    busy = set()
    for job in jobs:
        if not isinstance(job, dict):
            raise TypeError('invalid task')
        actor, lead, kind = (job.get(k) for k in ('id', 'partner', 'kind'))
        if (
            not isinstance(actor, str)
            or not isinstance(lead, str)
            or actor == lead
            or actor in busy
            or any(
                p not in scene.get('cast', cast) or cast[p].get('at') != scene.get('at')
                for p in (actor, lead)
            )
        ):
            raise ValueError('task needs two visible actors and an available performer')
        busy.add(actor)
        start, cue = local(job.get('start', 0)), local(job.get('on'))
        if (
            type(start) not in (float, int)
            or type(cue) not in (float, int)
            or not 0 <= start <= cue - 0.52
            or cue + 0.57 > scene['end'] - scene['start'] + 1e-6
        ):
            raise ValueError('task needs time to act and respond within the shot')

        def act(t, dur, actor=actor, **options):
            return {'id': actor, 't': round(t, 6), 'dur': round(dur, 6), **options}

        span = cue - start
        if kind == 'warmup':
            # Loosen one shoulder, then release the stretch to assist.
            moves = [
                act(
                    start,
                    span * 0.68,
                    handL=[0.68, 1.96, 0.58],
                    handR=[0.03, 1.77, 0.85],
                    wristL=-1.38,
                    wristR=0.27,
                    look=[0.61, -0.62],
                    mood='calm',
                ),
                act(cue, 0.34, pose='talk', wristL=2.84, wristR=-0.61, lookAt=lead, reaction='notice'),
                act(cue + 0.25, 0.31, pose='reachL', wristL=1.41, gripL='open', mood='worried'),
            ]
        elif kind == 'count':
            moves = [
                act(start, 0.26, pose='talk', gripR='point', wristR=-0.17, lookAt=lead, mood='curious'),
                act(start + span * 0.4, span * 0.31, posture='stoop', handR=[0.62, 1.63, 0.66], wristR=-0.58),
                act(
                    cue,
                    0.55,
                    posture='stand',
                    pose='cheer',
                    gripR='open',
                    wristL=0.3,
                    wristR=-0.3,
                    lookAt=lead,
                    mood='happy',
                    reaction='relax',
                ),
            ]
        elif kind == 'lights':
            item = job.get('item')
            lights = [
                e for e in scene.get('background', []) if e.get('kind') == 'lights' and e.get('item') == item
            ]
            if len(lights) != 1:
                raise ValueError('lights task needs one matching garland')
            lights[0]['t'] = cue
            moves = [
                act(start, span, handL=[-1.08, 1.65, 0.44], wristL=1.47, gripL='point', look=[-0.97, -0.43]),
                act(cue, 0.31, look=[-0.85, 0.89], mood='delight', reaction='notice'),
                act(cue + 0.24, 0.31, pose='clasp', wristL=0.86, wristR=-0.86, gripL='relax', lookAt=lead),
            ]
        else:
            raise ValueError('unknown supporting task')
        scene.setdefault('acts', []).extend(moves)
