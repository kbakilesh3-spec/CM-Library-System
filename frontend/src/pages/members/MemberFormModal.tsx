import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { memberApi } from '../../api/api';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { Member, MemberType } from '../../types';

interface MemberFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberToEdit?: Member | null;
}

export const MemberFormModal: React.FC<MemberFormModalProps> = ({ isOpen, onClose, memberToEdit }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [membershipType, setMembershipType] = useState<MemberType>('STUDENT');
  const [department, setDepartment] = useState('');
  const [course, setCourse] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('1st');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState('Other');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [maxBooksAllowed, setMaxBooksAllowed] = useState(3);
  const [createUserAccount, setCreateUserAccount] = useState(true);
  const [password, setPassword] = useState('Member@123');

  const isEdit = !!memberToEdit;

  useEffect(() => {
    if (memberToEdit) {
      setFirstName(memberToEdit.firstName);
      setLastName(memberToEdit.lastName);
      setEmail(memberToEdit.email);
      setPhone(memberToEdit.phone || '');
      setMembershipType(memberToEdit.membershipType);
      setDepartment(memberToEdit.department || '');
      setCourse(memberToEdit.course || '');
      setYearOfStudy(memberToEdit.yearOfStudy || '1st');
      setAddress(memberToEdit.address || '');
      setGender(memberToEdit.gender || 'Other');
      setDateOfBirth(memberToEdit.dateOfBirth || '');
      setMaxBooksAllowed(memberToEdit.maxBooksAllowed || 3);
      setCreateUserAccount(false);
    } else {
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setMembershipType('STUDENT');
      setDepartment('Computer Science and Engineering');
      setCourse('B.Tech');
      setYearOfStudy('1st');
      setAddress('');
      setGender('Male');
      setDateOfBirth('2004-01-01');
      setMaxBooksAllowed(3);
      setCreateUserAccount(true);
      setPassword('Member@123');
    }
  }, [memberToEdit, isOpen]);

  const saveMutation = useMutation({
    mutationFn: (data: any) =>
      isEdit && memberToEdit ? memberApi.update(memberToEdit.id, data) : memberApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      showToast(isEdit ? 'Member details updated' : 'Member successfully registered!');
      onClose();
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to save member', 'error');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      gender,
      dateOfBirth: dateOfBirth || undefined,
      address: address.trim() || undefined,
      department: department.trim() || undefined,
      course: course.trim() || undefined,
      yearOfStudy: yearOfStudy || undefined,
      membershipType,
      maxBooksAllowed,
      createUserAccount: !isEdit ? createUserAccount : undefined,
      password: !isEdit && createUserAccount ? password : undefined,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Member Profile' : 'Register New Member'} maxWidth="2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              First Name *
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Aarav"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Last Name *
            </label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Sharma"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Membership Category *
            </label>
            <select
              value={membershipType}
              onChange={(e) => {
                const type = e.target.value as MemberType;
                setMembershipType(type);
                setMaxBooksAllowed(type === 'FACULTY' ? 10 : 3);
              }}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            >
              <option value="STUDENT">Student (Standard 3 Books)</option>
              <option value="FACULTY">Faculty (High Quota 10 Books)</option>
              <option value="RESEARCHER">Researcher</option>
              <option value="STAFF">Staff</option>
              <option value="PUBLIC">Public Patron</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Borrowing Quota (Books)
            </label>
            <input
              type="number"
              min="1"
              max="25"
              value={maxBooksAllowed}
              onChange={(e) => setMaxBooksAllowed(parseInt(e.target.value) || 1)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Department
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Computer Science & Engineering"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Course / Degree
            </label>
            <input
              type="text"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="B.Tech CSE"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>
        </div>

        {!isEdit && (
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-3">
            <label className="flex items-center space-x-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={createUserAccount}
                onChange={(e) => setCreateUserAccount(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Create Web Login Account for Self-Service Portal</span>
            </label>

            {createUserAccount && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Default Portal Password
                </label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full sm:w-64 px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={saveMutation.isPending}>
            {isEdit ? 'Save Changes' : 'Register Member'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
