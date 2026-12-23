"""Where a paper film keeps its working files. Finished videos go to output/papercraft through core.workspace."""
from pathlib import Path


PROJECTS_ROOT = Path(__file__).resolve().parents[2] / 'projects'
PAPER = 'papercraft'


def job_dir(name):
    """projects/papercraft/<name>, or projects/<name> for a film prepared before the folders were unified."""
    current, old = PROJECTS_ROOT / PAPER / name, PROJECTS_ROOT / name
    return old if (old / 'timeline.json').is_file() and not current.exists() else current


def project_dir(film, timeline):
    """Use the project owning the timeline, with a fallback for external inputs."""
    projects = PROJECTS_ROOT.resolve()
    timeline_dir = Path(timeline).resolve().parent
    if projects in timeline_dir.parents:
        parts = timeline_dir.relative_to(projects).parts
        if parts[0] != PAPER:
            return projects / parts[0]
        if len(parts) > 1:
            return projects / PAPER / parts[1]
    film_path = Path(film).resolve()
    return projects / PAPER / (film_path.parent.name or film_path.stem)
