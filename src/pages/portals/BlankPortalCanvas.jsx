import React from 'react';

/**
 * Minimal blank white workspace canvas rendered immediately after portal login.
 * Each portal wraps or replaces this component when implementing features one by one.
 */
export const BlankPortalCanvas = ({ portal }) => (
  <main
    data-portal-workspace={portal}
    style={{
      width: '100%',
      minHeight: '100vh',
      backgroundColor: '#FFFFFF',
    }}
  />
);
