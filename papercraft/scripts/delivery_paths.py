from itertools import count
from pathlib import Path


PROJECTS_ROOT = Path(__file__).resolve().parents[2] / 'projects'


def project_dir(film, timeline):
    """Use the project owning the timeline, with a fallback for external inputs."""
    projects = PROJECTS_ROOT.resolve()
    timeline_dir = Path(timeline).resolve().parent
    if projects in timeline_dir.parents:
        return projects / timeline_dir.relative_to(projects).parts[0]
    film_path = Path(film).resolve()
    return projects / (film_path.parent.name or film_path.stem)


def reserve_delivery_dir(project):
    project.mkdir(parents=True, exist_ok=True)
    for number in count(1):
        folder = project / ('outputs' if number == 1 else f'outputs-{number}')
        try:
            folder.mkdir()
        except FileExistsError:
            continue
        return folder
