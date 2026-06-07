interface Props {
    language: string
  }
  
  const colors: Record<string, string> = {
    angular:      'bg-red-100 text-red-800',
    astro:        'bg-slate-100 text-slate-800',
    bash:         'bg-gray-100 text-gray-700',
    bootstrap:    'bg-indigo-100 text-indigo-800',
    c:            'bg-stone-50 text-stone-700',
    cpp:          'bg-slate-50 text-slate-700',
    csharp:       'bg-indigo-50 text-indigo-700',
    css:          'bg-pink-50 text-pink-700',
    dart:         'bg-sky-50 text-sky-700',
    django:       'bg-green-100 text-green-800',
    dockerfile:   'bg-blue-100 text-blue-800',
    elixir:       'bg-fuchsia-50 text-fuchsia-700',
    express:      'bg-gray-50 text-gray-800',
    fastapi:      'bg-teal-100 text-teal-800',
    flask:        'bg-slate-200 text-slate-800',
    flutter:      'bg-sky-100 text-sky-800',
    gatsby:       'bg-purple-200 text-purple-900',
    go:           'bg-cyan-50 text-cyan-700',
    haskell:      'bg-violet-100 text-violet-800',
    html:         'bg-orange-50 text-orange-700',
    ionic:        'bg-blue-200 text-blue-900',
    java:         'bg-red-50 text-red-700',
    javascript:   'bg-amber-50 text-amber-700',
    json:         'bg-yellow-50 text-yellow-800',
    jsx:          'bg-sky-50 text-sky-700',
    kotlin:       'bg-purple-100 text-purple-800',
    laravel:      'bg-red-50 text-red-600',
    lua:          'bg-lime-50 text-lime-700',
    markdown:     'bg-neutral-50 text-neutral-700',
    nestjs:       'bg-rose-100 text-rose-800',
    nextjs:       'bg-zinc-800 text-zinc-100',
    nuxt:         'bg-emerald-50 text-emerald-700',
    perl:         'bg-cyan-100 text-cyan-800',
    php:          'bg-purple-50 text-purple-700',
    powershell:   'bg-indigo-100 text-indigo-800',
    python:       'bg-teal-50 text-teal-700',
    quasar:       'bg-blue-50 text-blue-700',
    r:            'bg-emerald-50 text-emerald-700',
    rails:        'bg-rose-50 text-rose-700',
    react:        'bg-cyan-100 text-cyan-800',
    reactnative:  'bg-sky-200 text-sky-900',
    remix:        'bg-blue-200 text-blue-900',
    ruby:         'bg-rose-50 text-rose-700',
    rust:         'bg-orange-100 text-orange-800',
    scala:        'bg-red-100 text-red-800',
    shell:        'bg-gray-100 text-gray-700',
    springboot:   'bg-green-50 text-green-700',
    sql:          'bg-green-50 text-green-700',
    svelte:       'bg-orange-50 text-orange-600',
    sveltekit:    'bg-orange-100 text-orange-700',
    swift:        'bg-orange-100 text-orange-800',
    symfony:      'bg-stone-100 text-stone-800',
    tailwind:     'bg-cyan-50 text-cyan-700',
    tsx:          'bg-blue-100 text-blue-800',
    typescript:   'bg-blue-50 text-blue-700',
    vite:         'bg-violet-50 text-violet-700',
    vue:          'bg-emerald-100 text-emerald-800',
    wordpress:    'bg-blue-100 text-blue-800',
    yaml:         'bg-amber-100 text-amber-800',
  }

  const aliases: Record<string, string> = {
    cs: 'csharp',
    docker: 'dockerfile',
    golang: 'go',
    md: 'markdown',
    next: 'nextjs',
    'next.js': 'nextjs',
    nuxtjs: 'nuxt',
    'nuxt.js': 'nuxt',
    reactjs: 'react',
    'react-native': 'reactnative',
    rn: 'reactnative',
    ror: 'rails',
    sh: 'bash',
    spring: 'springboot',
    'spring-boot': 'springboot',
    'spring boot': 'springboot',
    tailwindcss: 'tailwind',
    wp: 'wordpress',
    yml: 'yaml',
  }

  export default function LanguageBadge({ language }: Props) {
    const key = language.toLowerCase()
    const color = colors[aliases[key] ?? key] ?? 'bg-gray-100 text-gray-600'
    return (
      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>
        {language}
      </span>
    )
  }