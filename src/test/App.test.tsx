import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

// Mock AnatomyViewport so jsdom tests run without WebGL context
vi.mock('../components/AnatomyViewport', async () => {
  const React = await import('react');
  return {
    AnatomyViewport: React.forwardRef(function MockViewport(
      props: {
        visualState: {
          gender: string;
          selectedPartId: string | null;
          highlightedPartIds: string[];
          visibility: Record<string, boolean>;
          physiologyMode: string;
          livingMotion: boolean;
        };
        onSelectPart: (id: string) => void;
      },
      ref,
    ) {
      React.useImperativeHandle(ref, () => ({
        focusOnPoint: vi.fn(),
        setCameraView: vi.fn(),
      }));
      return (
        <div
          data-testid="mock-3d-viewport"
          data-gender={props.visualState.gender}
          data-selected={props.visualState.selectedPartId ?? ''}
          data-highlighted={props.visualState.highlightedPartIds.join(',')}
          data-skeleton-visible={String(props.visualState.visibility.skeletal)}
          data-skin-visible={String(props.visualState.visibility.integumentary)}
          data-physiology={props.visualState.physiologyMode}
          data-living={String(props.visualState.livingMotion)}
        >
          <button type="button" onClick={() => props.onSelectPart('heart')}>
            Click 3D Heart
          </button>
        </div>
      );
    }),
  };
});

describe('Humanitor App interactions', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('switches between Male and Female models and updates sex-specific anatomy', () => {
    render(<App />);
    const viewport = screen.getByTestId('mock-3d-viewport');
    expect(viewport).toHaveAttribute('data-gender', 'male');

    fireEvent.click(screen.getByRole('radio', { name: 'Female' }));
    expect(viewport).toHaveAttribute('data-gender', 'female');

    // Search for Uterus — should exist in Female mode
    const search = screen.getAllByPlaceholderText(/search organs/i)[0];
    fireEvent.change(search, { target: { value: 'Uterus' } });
    expect(screen.getByRole('button', { name: /Uterus/i })).toBeInTheDocument();

    // Switch back to Male — Uterus should no longer be listed
    fireEvent.click(screen.getByRole('radio', { name: 'Male' }));
    expect(screen.queryByRole('button', { name: /Uterus/i })).not.toBeInTheDocument();
  });

  it('filters the 3D model using Skeleton and Organs presets', () => {
    render(<App />);
    const viewport = screen.getByTestId('mock-3d-viewport');

    fireEvent.click(screen.getByRole('button', { name: 'Skeleton' }));
    expect(viewport).toHaveAttribute('data-skeleton-visible', 'true');
    expect(viewport).toHaveAttribute('data-skin-visible', 'false');

    fireEvent.click(screen.getByRole('button', { name: 'Organs' }));
    expect(viewport).toHaveAttribute('data-skeleton-visible', 'false');
    expect(viewport).toHaveAttribute('data-skin-visible', 'true');
  });

  it('syncs 3D clicks with the anatomy detail panel and related symptoms', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Click 3D Heart' }));

    expect(screen.getByRole('heading', { name: 'Heart' })).toBeInTheDocument();
    expect(screen.getByText('Cor')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chest Pressure & Tightness/i })).toBeInTheDocument();
  });

  it('highlights affected 3D structures when selecting a symptom', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /Symptoms/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sciatica/i }));

    const viewport = screen.getByTestId('mock-3d-viewport');
    expect(viewport.getAttribute('data-highlighted')).toContain('sciatic_nerves');
    expect(viewport.getAttribute('data-highlighted')).toContain('lumbar_spine');
    expect(screen.getByText(/structures highlighted/i)).toBeInTheDocument();
  });

  it('switches to Bahasa Indonesia and supports bilingual anatomy search', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('radio', { name: 'ID' }));

    expect(screen.getByRole('radio', { name: 'Pria' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Wanita' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kerangka' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Gejala/i })).toBeInTheDocument();

    // Click 3D Heart -> shows Indonesian title "Jantung"
    fireEvent.click(screen.getByRole('button', { name: 'Click 3D Heart' }));
    expect(screen.getByRole('heading', { name: 'Jantung' })).toBeInTheDocument();

    // Bilingual search works using Indonesian query for newly added anatomy
    const search = screen.getAllByPlaceholderText(/cari organ/i)[0];
    fireEvent.change(search, { target: { value: 'Kelenjar Getah Bening' } });
    expect(screen.getByRole('button', { name: /Kelenjar Getah Bening/i })).toBeInTheDocument();

    // Drawer button toggle stays accessible and toggles the mobile inspector sheet
    const drawerBtn = screen.getByRole('button', { name: /Tampilkan panel anatomi/i });
    fireEvent.click(drawerBtn);
    expect(screen.getByRole('button', { name: /Sembunyikan panel anatomi/i })).toBeInTheDocument();
  });

  it('switches physiological modes (Rest/Active) and realistic Surface preset', () => {
    render(<App />);
    const viewport = screen.getByTestId('mock-3d-viewport');
    expect(viewport).toHaveAttribute('data-physiology', 'resting');
    expect(screen.getByText('72')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Active' }));
    expect(viewport).toHaveAttribute('data-physiology', 'active');
    expect(screen.getByText('118')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Surface' }));
    expect(viewport).toHaveAttribute('data-skin-visible', 'true');
    expect(viewport).toHaveAttribute('data-skeleton-visible', 'false');
    expect(screen.getByText('Crafted by afthdev.ai')).toBeInTheDocument();
  });
});
