import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import { CheeringCat, HeartCat, FlowerCat, StackedCats, DaisyCat } from 'trazo-stickers';
import {useEffect, useState} from 'react';
import {features, heroStats, quickstartCommands} from '@site/src/data/homepage';
import styles from './index.module.css';

function Wave({className}: {className?: string}) {
  return (
    <span className={className} aria-hidden="true">
      ww
    </span>
  );
}

function useFixedCatPosition() {
  useEffect(() => {
    const container = document.getElementById('hero-cats');
    if (!container) return;
    const cats = Array.from(container.children) as HTMLElement[];
    // Fixed positions - evenly distributed across the hero section
    const positions = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 200, y: 0 },
      { x: 300, y: 0 },
      { x: 200, y: 100 },
      { x: 100, y: 100 },
    ];
    cats.forEach((cat, index) => {
      const pos = positions[index] || { x: 0, y: 0 };
      cat.style.left = pos.x + 'px';
      cat.style.top = pos.y + 'px';
      cat.style.position = 'absolute';
      cat.style.opacity = '1';
    });
  }, []);
}

export default function Home(): ReactNode {
  useFixedCatPosition();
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
                <Heading as="h1" className={`${styles.heroTitle} ${styles.heroTitleAnim}`}>A small language<br/>that checks your types.</Heading>
                <p className={`${styles.heroText} ${styles.heroTextAnim}`}>
                  Vyx is made for embedding in applications and game engines.
                  Annotate what matters, keep inference where it works, and
                  compile to bytecode or native code.
                </p>
                <div className={`${styles.heroActions} ${styles.heroActionsAnim}`}>
                  <Link className="button button--lg button--primary" to="/docs/intro">
                    Read the docs
                  </Link>
                  <Link className="button button--lg button--secondary" to="/docs/getting-started/installation">
                    Get started
                  </Link>
                </div>
                <dl className={styles.heroStats}>
                  {heroStats.map((stat) => (
                    <div key={stat.value}>
                      <dt>{stat.value}</dt>
                      <dd>{stat.label}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className={styles.heroVisual} aria-hidden="true">
                <div className={`${styles.window} ${styles.heroWindow}`}>
                  <div className={styles.windowBar}>
                    <span className={styles.windowTitle}>( main.vyx )</span>
                    <span className={styles.windowButtons}>
                      <i />
                      <i />
                      <i className={styles.closeButton} />
                    </span>
                  </div>
                  <pre className={styles.code}>
                    <code>
                      <span className={styles.codeLine}>
                        <span className={styles.tokKeyword}>fn</span>{' '}
                        <span className={styles.tokFn}>main</span>() {'{'}
                      </span>
                      <span className={styles.codeLine}>
                        {'    '}
                        <span className={styles.tokKeyword}>let</span> name:{' '}
                        <span className={styles.tokType}>string</span> ={' '}
                        <span className={styles.tokString}>&quot;vyx&quot;</span>;
                      </span>
                      <span className={styles.codeLine}>
                        {'    '}print(
                        <span className={styles.tokString}>&quot;hello, &quot;</span> + name);
                      </span>
                      <span className={styles.codeLine}>
                        {'}'}
                        <span className={styles.cursor} />
                      </span>
                    </code>
                  </pre>
                  <div className={`${styles.windowBar} ${styles.windowBodyBar}`}>
                    <span className={styles.outputValue}>$ output</span>
                    <span>hello, vyx</span>
                  </div>
                </div>
                <div className={styles.heroBadges}>
                  <span className={`${styles.heroBadge} ${styles.heroBadgeA}`}>static types</span>
                  <span className={`${styles.heroBadge} ${styles.heroBadgeB}`}>bytecode vm</span>
                  <span className={`${styles.heroBadge} ${styles.heroBadgeC}`}>llvm native</span>
                </div>
                <div className={styles.heroCats} aria-hidden="true" id="hero-cats" data-randomize="true">
                  <HeartCat size={100} color="#ef444c" rotate={-5} />
                  <FlowerCat size={90} color="#f472b6" rotate={8} />
                  <FlowerCat size={80} color="#a78bfa" rotate={-8} />
                  <FlowerCat size={70} color="#fbbf24" rotate={5} />
                  <StackedCats size={110} color="#34d399" rotate={-3} />
                  <DaisyCat size={95} color="#f87171" rotate={2} />
                </div>
                <p className={styles.windowNote}>fig. 02 / run hello.vyx — compiler, VM and runtime are included.</p>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.ticker} aria-hidden="true">
          <div className={styles.tickerTrack}>
            {[0, 1].map((copy) => (
              <div className={styles.tickerGroup} key={copy}>
                {[
                  'STATIC TYPES',
                  'BYTECODE VM',
                  'LLVM BACKEND',
                  'SELF-HOSTED COMPILER',
                  'EMBEDDABLE RUNTIME',
                  'PACKAGES INCLUDED',
                ].map((item) => (
                  <span className={styles.tickerItem} key={item}>
                    {item}
                    <span className={styles.tickerDot}>◆</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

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
                  <code>{quickstartCommands}</code>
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
