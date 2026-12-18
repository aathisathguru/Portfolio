import { Link, useParams } from 'react-router-dom'
import { projects, split } from './data'
import { Viewer, Links, Tags } from './ui'

export default function Case() {
  const { slug } = useParams(),
    project = projects.find((x) => x.slug === slug)

  if (!project)
    return (
      <main>
        <h1>Project unavailable</h1>
        <Link to="/">Home</Link>
      </main>
    )
  const diagram = project.diagram ? (
    <img src={project.diagram} alt={project.title + ' architecture'} />
  ) : (
    <div className={project.slug === 'loanflow-ai' ? 'flow agents' : 'flow'}>
      {split(project.nodes).map((x, i) => (
        <span key={i}>{x}</span>
      ))}
    </div>
  )
  const images = [project.cover, ...(project.images || [])].filter(
    (url): url is string => !!url,
  )
  const details = [
    ['Overview', project.overview],
    ['Problem', project.problem],
    ['Proposed solution', project.solution],
    ['My role and contributions', project.role],
    [
      project.status === 'Planned' ? 'Planned features' : 'Key features',
      project.features,
      true,
    ],
    ['Technology stack', project.stack, true],
    ['Application workflow', project.workflow],
    ['Technical challenges', project.challenges],
    ['Learning outcomes', project.learning],
  ] as const
  return (
    <main className="study">
      <Link to="/#projects">← Back to Projects</Link>
      <small>
        {project.category} {project.status}
      </small>
      <h1>{project.title}</h1>
      <p>{project.description}</p>
      <div className="row">
        <Links project={project} />
      </div>
      {details.map(
        ([heading, text, tags]) =>
          text && (
            <div key={heading}>
              <h2>{heading}</h2>
              {tags ? <Tags value={text} /> : <p>{text}</p>}
            </div>
          ),
      )}
      {(project.nodes || project.diagram) && (
        <>
          <h2>Proposed architecture</h2>
          {diagram}
          <Viewer title="Architecture" label="Expand diagram">
            {diagram}
          </Viewer>
        </>
      )}
      {images.map((url, i) => (
        <div key={i}>
          <img
            loading="lazy"
            src={url}
            alt={project.title + ' screenshot ' + (i + 1)}
          />
          <Viewer url={url} title={project.title} label="Expand screenshot" />
        </div>
      ))}
      <Link to="/#projects">← Back to Projects</Link>
    </main>
  )
}
