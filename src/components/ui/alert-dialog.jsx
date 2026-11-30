// Adapted from shadcn/ui new-york AlertDialog (MIT); styled for the existing Little Days interface.
import * as React from 'react';
import { AlertDialog as Primitive } from 'radix-ui';
import { cn } from '@/lib/utils';
import { buttonVariants } from './button';
const AlertDialog=Primitive.Root;
const AlertDialogContent=React.forwardRef(({className,...props},ref)=><Primitive.Portal><Primitive.Overlay className="discard-overlay"/><Primitive.Content ref={ref} className={cn('discard-content',className)} {...props}/></Primitive.Portal>);
AlertDialogContent.displayName='AlertDialogContent';
const AlertDialogTitle=React.forwardRef(({className,...props},ref)=><Primitive.Title ref={ref} className={cn('discard-title',className)} {...props}/>);
AlertDialogTitle.displayName='AlertDialogTitle';
const AlertDialogDescription=React.forwardRef(({className,...props},ref)=><Primitive.Description ref={ref} className={cn('dialog-description',className)} {...props}/>);
AlertDialogDescription.displayName='AlertDialogDescription';
const AlertDialogAction=React.forwardRef(({className,...props},ref)=><Primitive.Action ref={ref} className={cn(buttonVariants(),className)} {...props}/>);
AlertDialogAction.displayName='AlertDialogAction';
const AlertDialogCancel=React.forwardRef(({className,...props},ref)=><Primitive.Cancel ref={ref} className={cn(buttonVariants({variant:'outline'}),className)} {...props}/>);
AlertDialogCancel.displayName='AlertDialogCancel';
export {AlertDialog,AlertDialogContent,AlertDialogTitle,AlertDialogDescription,AlertDialogAction,AlertDialogCancel};
