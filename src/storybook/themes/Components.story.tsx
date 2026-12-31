import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  LinearProgress,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'

import { themeStoryTitle } from '../storyTitle'

const Section = ({ name, children }: { name: string; children: React.ReactNode }) => (
  <Stack spacing={1}>
    <Typography variant="overline" color="text.secondary">
      {name}
    </Typography>
    {children}
  </Stack>
)

/** One of each MUI component the apps use, in the selected theme and mode. */
const Components = () => (
  <Stack spacing={3} divider={<Divider flexItem />}>
    <Section name="Button">
      <Stack direction="row" spacing={1}>
        <Button variant="contained">Contained</Button>
        <Button variant="outlined">Outlined</Button>
        <Button variant="text">Text</Button>
        <Button variant="contained" disabled>
          Disabled
        </Button>
      </Stack>
    </Section>
    <Section name="IconButton">
      <IconButton aria-label="more">⋮</IconButton>
    </Section>
    <Section name="TextField">
      <Stack direction="row" spacing={1}>
        <TextField label="Name" size="small" defaultValue="Ada" />
        <TextField label="Select" size="small" select defaultValue="a" sx={{ minWidth: 120 }}>
          <MenuItem value="a">First</MenuItem>
          <MenuItem value="b">Second</MenuItem>
        </TextField>
        <TextField label="With error" size="small" error helperText="Required" />
      </Stack>
    </Section>
    <Section name="Checkbox and Switch">
      <Stack direction="row" spacing={2}>
        <FormControlLabel control={<Checkbox defaultChecked />} label="Checkbox" />
        <FormControlLabel control={<Switch defaultChecked />} label="Switch" />
      </Stack>
    </Section>
    <Section name="Chip">
      <Stack direction="row" spacing={1}>
        <Chip label="Default" />
        <Chip label="Primary" color="primary" />
        <Chip label="Success" color="success" variant="outlined" />
      </Stack>
    </Section>
    <Section name="Avatar">
      <Avatar>AL</Avatar>
    </Section>
    <Section name="Alert">
      <Stack spacing={1}>
        <Alert severity="success">Saved</Alert>
        <Alert severity="warning">Check this</Alert>
        <Alert severity="error">Something failed</Alert>
      </Stack>
    </Section>
    <Section name="Card and Paper">
      <Stack direction="row" spacing={2}>
        <Card sx={{ width: 220 }}>
          <CardContent>
            <Typography>Card</Typography>
          </CardContent>
        </Card>
        <Paper sx={{ width: 220, p: 2 }}>
          <Typography>Paper</Typography>
        </Paper>
      </Stack>
    </Section>
    <Section name="List">
      <List
        dense
        sx={{ width: 240, bgcolor: 'background.paper' }}
        subheader={<ListSubheader>Group</ListSubheader>}
      >
        <ListItemButton selected>
          <ListItemText primary="Selected" />
        </ListItemButton>
        <ListItemButton>
          <ListItemText primary="Other" secondary="Secondary" />
        </ListItemButton>
      </List>
    </Section>
    <Section name="Table">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell align="right">Value</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Row</TableCell>
            <TableCell align="right">42</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Section>
    <Section name="Progress and Skeleton">
      <Stack spacing={1}>
        <LinearProgress />
        <Box>
          <CircularProgress size={24} />
        </Box>
        <Skeleton width={200} />
      </Stack>
    </Section>
    <Section name="Tooltip">
      <Tooltip title="A tooltip" open placement="right">
        <Button>Anchor</Button>
      </Tooltip>
    </Section>
  </Stack>
)

const meta: Meta<typeof Components> = {
  title: themeStoryTitle('Components'),
  component: Components,
}
export default meta

export const Default: StoryObj<typeof Components> = {}
