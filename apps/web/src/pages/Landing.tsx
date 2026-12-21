import { Fragment } from "react";
import { SignInButton } from '@clerk/react';

import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';


import {
  GlobalPageShell
} from '@/components';

export function Landing() {
  return (
    <Fragment>
      <GlobalPageShell>
        <Paper variant="hero">
          <Stack direction="column">
            <Typography variant="h1">Simplify your life.</Typography>
            <Typography variant="h5"> Manage all kinds of lists in one place.</Typography>
            <SignInButton mode="modal">
              {/* @ts-ignore */}
              <Button variant='heroContained' color="inherit">
                <Typography variant="h6"> Get Started - It's free! </Typography>
              </Button>
            </SignInButton>
          </Stack>
        </Paper>
      </GlobalPageShell>
    </Fragment>
  )
}
