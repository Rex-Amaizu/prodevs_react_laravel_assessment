export type Role = { id: number; title: string }
export type Decision = 'Shortlisted' | 'Declined'
export type Applicant = { id: number; role_id: number; name: string; status: 'New' | Decision }

async function request<T>(path: string, status?: Decision): Promise<T> {
    const response = await fetch('/api/' + path, {
        method: status ? 'PATCH' : 'GET',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector<HTMLMetaElement>('meta[name=csrf-token]')!.content,
        },
        body: status ? JSON.stringify({status}) : undefined,
    })
    if (!response.ok) throw new Error(response.status === 409
        ? 'Already reviewed. Refresh to see the saved decision.'
        : status ? 'Could not confirm the save. Refresh before retrying.' : 'Could not load applications.')
    return response.json()
}

export const getRoles = () => request<Role[]>('roles')
export const getQueue = (id: number) => request<Applicant[]>('roles/' + id + '/applications')
export const decide = (id: number, status: Decision) =>
    request<{id: number; status: Decision}>('applications/' + id + '/status', status)
