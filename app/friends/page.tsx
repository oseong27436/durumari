import Header from '../components/Header';
import Toolbar from '../components/Toolbar';

export default function FriendsPage() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f4f5f0' }}>
      <Header title="친구" />
      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 56,
        paddingBottom: 56,
      }}>
        <p style={{ color: '#aaa', fontSize: 14 }}>친구 목록</p>
      </main>
      <Toolbar />
    </div>
  );
}
