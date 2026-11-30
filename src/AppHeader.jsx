import React from 'react';
import {Button} from '@/components/ui/button';
import {LogOut} from 'lucide-react';

export function Wordmark() {
  return <span className="wordmark"><span className="wordmark-little">little</span>{' '}<span className="wordmark-days">days</span></span>;
}

export function AppHeader({onLogout, action}) {
  return <header className="site-header">
    <Wordmark/>
    <div className="header-actions">
      {action}
      <Button variant="ghost" className="logout" onClick={onLogout} aria-label="Log out" title="Log out">
        <LogOut size={20} strokeWidth={1.75} aria-hidden="true"/>
      </Button>
    </div>
  </header>;
}
