import { experience, projects, tools } from "../lib/tech-data";
import StretchWord from "./stretch-word";

export default function TechPanel() {
  return (
    <>
      <section className="hero">
        <StretchWord text="BUILDER" />
        <div className="stage" data-stage />
        <div className="hero-foot">
          <p className="lead">
            I&apos;m Aswin, a senior software engineer at Teleparty. After hours I design, build and
            ship my own products.
          </p>
          <div className="actions">
            <a className="button" href="https://github.com/aswinzz" target="_blank" rel="noreferrer">
              See my GitHub
            </a>
            <a className="text-link" href="mailto:aswinvb.aswin6@gmail.com">
              Email me
            </a>
          </div>
        </div>
      </section>

      <section className="block">
        <h2>Things I&apos;ve shipped</h2>
        <ul className="projects">
          {projects.map((project) => (
            <li key={project.title}>
              <a href={project.link} target="_blank" rel="noreferrer">
                <h3>{project.title}</h3>
                <p>{project.desc}</p>
                <p className="quiet">{project.stack}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="block">
        <h2>Where I&apos;ve worked</h2>
        <ol className="jobs">
          {experience.map((job) => (
            <li key={job.company}>
              <div className="job-head">
                <h3>{job.company}</h3>
                <p>{job.role}</p>
                <p className="quiet">{job.period}</p>
              </div>
              <ul>
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="block">
        <h2>What I build with</h2>
        <dl className="tools">
          {tools.map((tool) => (
            <div key={tool.area}>
              <dt>{tool.area}</dt>
              <dd>{tool.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="block foot">
        <h2>Building something?</h2>
        <nav aria-label="Tech links">
          <a className="text-link" href="mailto:aswinvb.aswin6@gmail.com">Email</a>
          <a className="text-link" href="https://github.com/aswinzz" target="_blank" rel="noreferrer">GitHub</a>
          <a className="text-link" href="https://twitter.com/aswinvb1" target="_blank" rel="noreferrer">Twitter</a>
        </nav>
      </footer>
    </>
  );
}
