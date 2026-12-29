import React from 'react';
import {Slot} from '@radix-ui/react-slot';
import {cva} from 'class-variance-authority';
import {clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';
export const cn=(...args)=>twMerge(clsx(args));
const buttonVariants=cva('inline-flex items-center justify-center rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 disabled:opacity-60',{
  variants:{variant:{default:'bg-blue-600 text-white hover:bg-blue-700',outline:'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'},size:{default:'h-10 px-4',lg:'h-12 px-6'}},
  defaultVariants:{variant:'default',size:'default'}
});
export const Button=React.forwardRef(function Button({className,variant,size,asChild=false,...props},ref){
  const Comp=asChild?Slot:'button';
  return <Comp ref={ref} className={cn(buttonVariants({variant,size}),className)} {...props}/>;
});
export function Card({className,...props}){return <div className={cn('rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm',className)} {...props}/>}
export const Input=React.forwardRef(function Input({className,...props},ref){
  return <input ref={ref} className={cn('h-10 rounded-lg border border-slate-200 bg-white px-3 text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-400',className)} {...props}/>;
});
