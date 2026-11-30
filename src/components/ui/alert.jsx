// Adapted from shadcn/ui new-york Alert (MIT); role and element remain configurable.
import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const alertVariants=cva('',{variants:{variant:{default:'',demo:'demo-notice',success:'save-success',destructive:'form-error',warning:'file-warnings'}},defaultVariants:{variant:'default'}});
const Alert=React.forwardRef(({className,variant,as:Comp='div',role='alert',...props},ref)=><Comp ref={ref} role={role} className={cn(alertVariants({variant}),className)} {...props}/>);
Alert.displayName='Alert';
export {Alert};
