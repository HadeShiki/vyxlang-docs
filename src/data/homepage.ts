export type Feature = {
  file: string;
  title: string;
  body: string;
  icon: string;
};

export const sampleCode = `struct Point { x: i32, y: i32 };

fn sum(p: Point): i32 {
    return p.x + p.y;
}

fn main() {
    let p: Point;
    p.x = 3;
    p.y = 4;
    print(sum(p));
}`;

export const quickstartCommands = `$ vyx run hello.vyx
$ vyx build hello.vyx -o hello.vxx
$ vyx run-bundle hello.vxx
$ vyx pkg init`;

export const heroStats = [
  {value: '0.0.1', label: 'release'},
  {value: 'VM + LLVM', label: 'backends'},
  {value: 'self-hosted', label: 'compiler'},
];

export const features: Feature[] = [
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
