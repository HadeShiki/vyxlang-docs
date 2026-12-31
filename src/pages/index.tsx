import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import styles from './index.module.css';

const sample = `struct Point { x: i32, y: i32 };

fn sum(p: Point): i32 {
    return p.x + p.y;
}

fn main() {
    let p: Point;
    p.x = 3;
    p.y = 4;
    print(sum(p));
}`;

type Feature = {
  file: string;
  title: string;
  body: string;
  icon: string;
};

const features: Feature[] = [
  {
    file: 'static.types',
    title: 'Static where it counts',
    body: 'Locals infer from their initializers. Parameters and returns are annotated, with structs, enums, optionals, closures, and generics checked before code runs.',
    icon: '>_',
  },
  {
    file: 'three.compilers',
    title: 'One language, three compilers',
    body: 'A register-based bytecode VM keeps startup quick. An LLVM backend emits native code. A compiler written in Vyx builds itself to a fixed point.',
    icon: '[]',
  },
  {
    file: 'stdlib.pkg',
    title: 'Packages and runtime included',
    body: 'vyx.pkg manifests are real Vyx source. The package store, a C runtime, and stdlib modules for math, strings, collections, files, time, and graphics ship with the compiler.',
    icon: '##',
  },
];

function Wave({className}: {className?: string}) {
  return (
    <span className={className} aria-hidden="true">
      ww
    </span>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="Vyx"
      description="Vyx is a statically typed, embeddable scripting language with a bytecode VM, an LLVM native backend, and a self-hosted compiler."
    >
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className="container">
            <div className={styles.metaRow}>
              <span>FIG. 01 / VYX LANGUAGE</span>
              <span className={styles.metaRight}>
                <span>VYX 0.0.1 / COMPILER + VM</span>
                <span>STATUS: READY TO RUN</span>
              </span>
              <span className={styles.zigzag}>wwwwwww</span>
            </div>

            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <Wave className={styles.waveTop} />
                <Heading as="h1" className={styles.heroTitle}>
                  A small language
                  <br />
                  that checks
                  <br />
                  your types.
                </Heading>
                <p className={styles.heroText}>
                  Vyx is made for embedding in applications and game engines.
                  Annotate what matters, keep inference where it works, and
                  compile to bytecode or native code.
                </p>
                <div className={styles.heroActions}>
                  <Link className="button button--lg button--primary" to="/docs/intro">
                    Read the docs
                  </Link>
                  <Link className="button button--lg button--secondary" to="/docs/getting-started/installation">
                    Get started
                  </Link>
                </div>
                <dl className={styles.heroStats}>
                  <div>
                    <dt>0.0.1</dt>
                    <dd>release</dd>
                  </div>
                  <div>
                    <dt>VM + LLVM</dt>
                    <dd>backends</dd>
                  </div>
                  <div>
                    <dt>self-hosted</dt>
                    <dd>compiler</dd>
                  </div>
                </dl>
              </div>

              <div className={styles.heroVisual}>
                <div className={styles.window}>
                  <div className={styles.windowBar}>
                    <span className={styles.windowTitle}>( HELLO.VYX )</span>
                    <span className={styles.windowButtons} aria-hidden="true">
                      <i />
                      <i />
                      <i className={styles.closeButton} />
                    </span>
                  </div>
                  <pre className={styles.code}>
                    <code>{sample}</code>
                  </pre>
                  <div className={styles.windowBar}>
                    <span className={styles.windowTitle}>RUN OK</span>
                    <span className={styles.windowTitle}>
                      OUTPUT: <b className={styles.outputValue}>7</b>
                    </span>
                  </div>
                </div>
                <p className={styles.windowNote}>
                  vyx run hello.vyx / exits 0, prints 7
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.features}>
          <div className="container">
            <div className={styles.sectionHead}>
              <Heading as="h2">Small language, practical runtime.</Heading>
              <Wave className={styles.wave} />
            </div>
            <div className={styles.featureGrid}>
              {features.map((feature) => (
                <article key={feature.title} className={styles.feature}>
                  <div className={styles.windowBar}>
                    <span className={styles.windowTitle}>( {feature.file} )</span>
                  </div>
                  <div className={styles.featureBody}>
                    <span className={styles.featureIcon} aria-hidden="true">
                      {feature.icon}
                    </span>
                    <Heading as="h3">{feature.title}</Heading>
                    <p>{feature.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.quickstart}>
          <div className="container">
            <div className={styles.quickstartGrid}>
              <div className={styles.quickstartCopy}>
                <Heading as="h2">From source to output.</Heading>
                <p>
                  Build the compiler once, then run Vyx files directly or build
                  a portable bytecode bundle.
                </p>
                <Link className="button button--lg button--primary" to="/docs/getting-started/installation">
                  Installation guide
                </Link>
              </div>
              <div className={styles.window}>
                <div className={styles.windowBar}>
                  <span className={styles.windowTitle}>( TERMINAL )</span>
                  <span className={styles.windowButtons} aria-hidden="true">
                    <i />
                    <i />
                    <i className={styles.closeButton} />
                  </span>
                </div>
                <pre className={styles.commands}>
                  <code>{`$ vyx run hello.vyx
$ vyx build hello.vyx -o hello.vxx
$ vyx run-bundle hello.vxx
$ vyx pkg init`}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.mark}>
          <div className="container">
            <p className={styles.markName}>( vyx )</p>
            <p className={styles.markSub}>types. bytecode. native.</p>
            <span className={styles.zigzag}>www</span>
            <div className={styles.markRule} />
            <Heading as="h2" className={styles.markTitle}>
              vyx is ready to run
            </Heading>
            <p className={styles.markLine}>
              STATIC TYPES · BYTECODE VM · LLVM BACKEND
            </p>
            <span className={styles.zigzag}>www</span>
          </div>
        </section>
      </main>
    </Layout>
  );
}
